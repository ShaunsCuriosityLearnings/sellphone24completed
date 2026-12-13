/**
 * SellPhoneCash — Buy Phones Inventory Sync (Google Apps Script)
 *
 * Expected Sheet Columns (Row 1 headers):
 *   Sr. No. | Date | Image | Item | IMEI | Selling Price | Launch | Sync Status
 *
 * Setup:
 *   1. Open your Google Sheet -> Extensions -> Apps Script.
 *   2. Paste this entire file into Code.gs and save.
 *   3. Set SYNC_SECRET below to match SHEET_SYNC_SECRET in your backend/.env.
 *   4. Reload the Google Sheet -> click menu "SellPhoneCash" ->
 *      a) "Setup Launch & Status Columns" (adds Launch checkboxes if missing)
 *      b) "Install Auto-Sync Trigger" (authorizes Drive + URL fetch + checkbox trigger)
 */

const CONFIG = {
  API_URL: "https://www.sellphonecash.com/api/buy-products/sheet-sync",
  PUBLIC_PRODUCTS_URL: "https://www.sellphonecash.com/api/buy-products",
  SYNC_SECRET: "CHANGE_ME_TO_MATCH_BACKEND_ENV", // Must match SHEET_SYNC_SECRET in backend/.env
  SHEET_NAME: "", // Leave empty to use the active sheet, or set e.g. "Sheet1"
};

/**
 * Adds custom menu when the spreadsheet opens.
 */
function onOpen() {
  SpreadsheetApp.getUi()
    .createMenu("SellPhoneCash")
    .addItem("Mark Already Live Devices", "markAlreadyLiveDevices")
    .addItem("Sync All Checked Rows", "syncAllCheckedRows")
    .addItem("Setup Launch & Status Columns", "setupColumns")
    .addItem("Fix Columns (Condition, Launch, Status)", "fixColumnOrder")
    .addItem("Install Auto-Sync Trigger", "installEditTrigger")
    .addToUi();
}

/**
 * Installable onEdit trigger: runs automatically when a user checks the "Launch" box.
 */
function handleSheetEdit(e) {
  if (!e || !e.range) return;

  const sheet = e.range.getSheet();
  if (CONFIG.SHEET_NAME && sheet.getName() !== CONFIG.SHEET_NAME) return;

  const row = e.range.getRow();
  const col = e.range.getColumn();

  const colMap = getColumnMap(sheet);
  if (row <= colMap.headerRow) return; // Ignore title/header rows
  if (!colMap.launch) return;

  const isLaunchCol = col === colMap.launch;
  const isSoldCol = colMap.sold && col === colMap.sold;
  const editableDataCols = [
    colMap.srNo,
    colMap.date,
    colMap.image,
    colMap.item,
    colMap.imei,
    colMap.sellingPrice,
    colMap.condition,
    colMap.description,
  ].filter(Boolean);
  const isDataCol = editableDataCols.includes(col);

  if (!isLaunchCol && !isSoldCol && !isDataCol) return;

  // Trigger sync when Sold is toggled, Launch is toggled, or a data column is edited on a launched row
  const isLaunched = sheet.getRange(row, colMap.launch).getValue() === true;
  const isSold = colMap.sold ? sheet.getRange(row, colMap.sold).getValue() === true : false;
  if (!isLaunchCol && !isSoldCol && !isLaunched && !isSold) return;

  syncSingleRow(sheet, row, colMap);
}

/**
 * Menu action: fetches live BuyPhones products from sellphonecash.com and
 * checks the Launch box + updates Sync Status for every matching Sr. No. already live.
 */
function markAlreadyLiveDevices() {
  const sheet = getTargetSheet();
  const colMap = getColumnMap(sheet);

  if (!colMap.srNo || !colMap.launch) {
    SpreadsheetApp.getUi().alert('Missing "Sr. No." or "Launch" column. Run "Setup Launch & Status Columns" first.');
    return;
  }

  const response = UrlFetchApp.fetch(CONFIG.PUBLIC_PRODUCTS_URL, {
    method: "get",
    muteHttpExceptions: true,
  });

  if (response.getResponseCode() !== 200) {
    SpreadsheetApp.getUi().alert(`Could not fetch live products (HTTP ${response.getResponseCode()}).`);
    return;
  }

  const products = JSON.parse(response.getContentText() || "[]");
  const liveBySrNo = {};
  const toFullUrl = (u) => {
    const s = String(u || "").trim();
    if (!s) return "";
    if (/^https?:\/\//i.test(s)) return s;
    return `https://www.sellphonecash.com${s.startsWith("/") ? "" : "/"}${s}`;
  };

  products.forEach((p) => {
    if (p.status !== "published") return;
    const rawImgs = [
      p.images && p.images.frontView,
      p.images && p.images.sideView,
      p.images && p.images.backView,
    ].concat(Array.isArray(p.gallery) ? p.gallery : []);
    const uniqueImgs = [];
    rawImgs.forEach((u) => {
      const full = toFullUrl(u);
      if (full && uniqueImgs.indexOf(full) === -1) uniqueImgs.push(full);
    });

    (p.inventoryUnits || []).forEach((u) => {
      const sr = String(u.srNo || "").trim();
      if (sr && u.status !== "sold") {
        liveBySrNo[sr] = {
          brand: p.brand,
          category: p.category,
          price: p.price,
          stock: p.stock,
          images: uniqueImgs,
        };
      }
    });
  });

  const lastRow = sheet.getLastRow();
  const startRow = colMap.headerRow + 1;
  if (lastRow < startRow) {
    SpreadsheetApp.getUi().alert("No data rows found.");
    return;
  }

  const numRows = lastRow - startRow + 1;
  const lastCol = Math.max(sheet.getLastColumn(), colMap.launch, colMap.syncStatus || 1);
  const displayGrid = sheet.getRange(startRow, 1, numRows, lastCol).getDisplayValues();
  const launchColIdx = colMap.launch - 1;
  const srColIdx = colMap.srNo - 1;
  const statusColIdx = colMap.syncStatus ? colMap.syncStatus - 1 : -1;

  const launchUpdates = sheet.getRange(startRow, colMap.launch, numRows, 1).getValues();
  const statusUpdates = colMap.syncStatus
    ? sheet.getRange(startRow, colMap.syncStatus, numRows, 1).getValues()
    : null;
  const imageUpdates = colMap.image
    ? sheet.getRange(startRow, colMap.image, numRows, 1).getValues()
    : null;

  let markedCount = 0;

  for (let i = 0; i < numRows; i++) {
    const sr = String(displayGrid[i][srColIdx] || "").trim();
    if (!sr || !liveBySrNo[sr]) continue;

    const info = liveBySrNo[sr];
    launchUpdates[i][0] = true;
    if (statusUpdates && statusColIdx >= 0) {
      statusUpdates[i][0] = `✅ Already Live (${info.brand} / ${info.category}) | AED ${info.price}`;
    }
    if (imageUpdates && info.images && info.images.length > 0) {
      imageUpdates[i][0] = info.images.join("\n");
    }
    markedCount++;
  }

  // Batch write all updates in fast API calls instead of looping per cell
  sheet.getRange(startRow, colMap.launch, numRows, 1).setValues(launchUpdates);
  if (statusUpdates) {
    sheet.getRange(startRow, colMap.syncStatus, numRows, 1).setValues(statusUpdates);
  }
  if (imageUpdates) {
    const imgRange = sheet.getRange(startRow, colMap.image, numRows, 1);
    imgRange.setWrapStrategy(SpreadsheetApp.WrapStrategy.CLIP);
    imgRange.setValues(imageUpdates);
  }

  SpreadsheetApp.getUi().alert(`Done! Marked ${markedCount} already-live devices as Launched.`);
}

/**
 * Menu action: sync every row where Launch == TRUE (batch-reads sheet to avoid timeouts).
 */
function syncAllCheckedRows() {
  const sheet = getTargetSheet();
  const colMap = getColumnMap(sheet);

  if (!colMap.condition) {
    sheet.getRange(hRow, nextCol).setValue("Condition").setFontWeight("bold");
    colMap.condition = nextCol;
    nextCol++;
  }

  if (!colMap.launch) {
    SpreadsheetApp.getUi().alert('Missing "Launch" column. Run "Setup Launch & Status Columns" first.');
    return;
  }

  const lastRow = sheet.getLastRow();
  const startRow = colMap.headerRow + 1;
  if (lastRow < startRow) {
    SpreadsheetApp.getUi().alert("No data rows found.");
    return;
  }

  const numRows = lastRow - startRow + 1;
  const lastCol = Math.max(sheet.getLastColumn(), colMap.launch, colMap.syncStatus || 1);
  const rawGrid = sheet.getRange(startRow, 1, numRows, lastCol).getValues();
  const displayGrid = sheet.getRange(startRow, 1, numRows, lastCol).getDisplayValues();

  const launchIdx = colMap.launch - 1;
  const itemIdx = colMap.item ? colMap.item - 1 : -1;
  const imeiIdx = colMap.imei ? colMap.imei - 1 : -1;

  let synced = 0;
  let failed = 0;

  for (let i = 0; i < numRows; i++) {
    if (rawGrid[i][launchIdx] !== true) continue;

    // Skip completely empty rows that happen to have a checked box
    const hasItem = itemIdx >= 0 && String(displayGrid[i][itemIdx] || "").trim() !== "";
    const hasImei = imeiIdx >= 0 && String(displayGrid[i][imeiIdx] || "").trim() !== "";
    if (!hasItem && !hasImei) continue;

    const rowNumber = startRow + i;
    const ok = syncSingleRow(sheet, rowNumber, colMap, rawGrid[i], displayGrid[i]);
    if (ok) synced++;
    else failed++;
  }

  SpreadsheetApp.getUi().alert(`Sync complete.\nPublished/Updated: ${synced}\nErrors: ${failed}`);
}

/**
 * Reads one row, resolves Drive/URL image, posts to backend, and writes Sync Status.
 * Optional preloadedRaw / preloadedDisplay avoid extra Sheet RPC calls during batch syncs.
 */
function syncSingleRow(sheet, row, colMap, preloadedRaw, preloadedDisplay) {
  const statusCell = colMap.syncStatus ? sheet.getRange(row, colMap.syncStatus) : null;
  if (statusCell) statusCell.setValue("⏳ Syncing...");

  try {
    const payload = buildRowPayload(sheet, row, colMap, preloadedRaw, preloadedDisplay);

    const response = UrlFetchApp.fetch(CONFIG.API_URL, {
      method: "post",
      contentType: "application/json",
      headers: {
        "x-sync-secret": CONFIG.SYNC_SECRET,
      },
      payload: JSON.stringify(payload),
      muteHttpExceptions: true,
    });

    const code = response.getResponseCode();
    const body = JSON.parse(response.getContentText() || "{}");
    const firstResult = Array.isArray(body.results) ? body.results[0] : null;

    if (code >= 200 && code < 300 && body.success && firstResult && firstResult.ok) {
      // Write complete deduplicated image URL collection back to the Image column
      if (colMap.image && Array.isArray(firstResult.gallery) && firstResult.gallery.length > 0) {
        const imgCell = sheet.getRange(row, colMap.image);
        imgCell.setWrapStrategy(SpreadsheetApp.WrapStrategy.CLIP);
        imgCell.setValue(firstResult.gallery.join("\n"));
      }

      if (firstResult.sold) {
        const msg = `🔴 Sold (Hidden) | Stock: ${firstResult.stock}`;
        if (statusCell) statusCell.setValue(msg);
        return true;
      }
      if (payload.launch === false) {
        const msg = `⏸️ Unpublished (Hidden) | Stock: ${firstResult.stock}`;
        if (statusCell) statusCell.setValue(msg);
        return true;
      }
      const imgTag = firstResult.imageUploaded ? " + Img" : "";
      const codeTag = firstResult.productCode ? `#${firstResult.productCode} ` : "";
      const msg = `✅ Published ${codeTag}(${firstResult.brand} / ${firstResult.category}${imgTag}) | Stock: ${firstResult.stock}`;
      if (statusCell) statusCell.setValue(msg);
      return true;
    }

    const errMsg = (firstResult && firstResult.error) || body.message || `HTTP ${code}`;
    if (statusCell) statusCell.setValue(`❌ ${errMsg}`);
    return false;
  } catch (err) {
    if (statusCell) statusCell.setValue(`❌ ${err.message}`);
    return false;
  }
}

/**
 * Extracts row values and converts Google Drive links to Base64 for Cloudinary upload.
 */
function buildRowPayload(sheet, row, colMap, preloadedRaw, preloadedDisplay) {
  const getDisplay = (col) => {
    if (!col) return "";
    if (preloadedDisplay) return String(preloadedDisplay[col - 1] || "").trim();
    return String(sheet.getRange(row, col).getDisplayValue() || "").trim();
  };
  const getRaw = (col) => {
    if (!col) return "";
    if (preloadedRaw) return preloadedRaw[col - 1];
    return sheet.getRange(row, col).getValue();
  };

  const srNo = getDisplay(colMap.srNo);
  const date = getDisplay(colMap.date);
  const item = getDisplay(colMap.item);
  const imei = getDisplay(colMap.imei);
  const sellingPrice = getDisplay(colMap.sellingPrice);
  const condition = getDisplay(colMap.condition);
  const description = getDisplay(colMap.description);
  const launch = colMap.launch ? getRaw(colMap.launch) === true : true;
  const sold = colMap.sold ? getRaw(colMap.sold) === true : false;

  const images = [];
  let imageUrl = "";
  let imageBase64 = "";

  if (colMap.image) {
    const rawImg = getRaw(colMap.image);
    const displayImg = getDisplay(colMap.image);

    // Handle Google Sheets CellImage inserted via URL
    if (rawImg && typeof rawImg === "object" && typeof rawImg.getUrl === "function") {
      const u = rawImg.getUrl() || "";
      if (u) {
        imageUrl = u;
        images.push({ imageUrl: u });
      }
    } else if (displayImg) {
      const entries = displayImg.split(/[\n,]+/).map((s) => s.trim()).filter(Boolean);
      entries.forEach((entry) => {
        const driveFileId = extractDriveFileId(entry);
        if (driveFileId) {
          const blob = DriveApp.getFileById(driveFileId).getBlob();
          const mime = blob.getContentType() || "image/jpeg";
          const b64 = Utilities.base64Encode(blob.getBytes());
          const dataUri = `data:${mime};base64,${b64}`;
          if (!imageBase64) imageBase64 = dataUri;
          images.push({ imageBase64: dataUri });
        } else if (/^https?:\/\//i.test(entry)) {
          if (!imageUrl) imageUrl = entry;
          images.push({ imageUrl: entry });
        }
      });
    }
  }

  return {
    srNo,
    date,
    item,
    imei,
    sellingPrice,
    condition,
    description,
    launch,
    sold,
    images,
    imageUrl,
    imageBase64,
  };
}

/**
 * Extracts Google Drive File ID from common Drive share URLs.
 */
function extractDriveFileId(url) {
  if (!url || url.indexOf("drive.google.com") === -1) return null;
  const match = url.match(/\/d\/([a-zA-Z0-9_-]{10,})/) || url.match(/[?&]id=([a-zA-Z0-9_-]{10,})/);
  return match ? match[1] : null;
}

/**
 * Auto-detects the header row (scans rows 1..5 for Item/IMEI) and maps column indices.
 * Supports sheets with a title row above headers (e.g. Row 1: "Zaid Stock", Row 2: "Sr. No. | Date | ...").
 */
function getColumnMap(sheet) {
  const lastCol = Math.max(sheet.getLastColumn(), 1);
  const scanRows = Math.min(Math.max(sheet.getLastRow(), 1), 5);
  const grid = sheet.getRange(1, 1, scanRows, lastCol).getValues();

  let headerRow = 1;
  let bestScore = -1;

  for (let r = 0; r < grid.length; r++) {
    let score = 0;
    for (let c = 0; c < grid[r].length; c++) {
      const k = String(grid[r][c] || "").toLowerCase().replace(/[^a-z0-9]/g, "");
      if (["srno", "date", "image", "item", "imei", "sellingprice", "launch", "syncstatus"].includes(k)) {
        score++;
      }
    }
    if (score > bestScore) {
      bestScore = score;
      headerRow = r + 1;
    }
  }

  const map = { headerRow };

  // Scan both row 1 and headerRow so Launch/Sync Status in row 1 or headerRow are both found
  const rowsToCheck = headerRow === 1 ? [1] : [1, headerRow];
  rowsToCheck.forEach((rNum) => {
    const rowVals = grid[rNum - 1] || [];
    rowVals.forEach((h, idx) => {
      const key = String(h || "").toLowerCase().replace(/[^a-z0-9]/g, "");
      const col = idx + 1;
      if (key === "srno" || key === "sr") map.srNo = col;
      else if (key === "date") map.date = col;
      else if (key === "image" || key === "photo") map.image = col;
      else if (key === "item" || key === "model" || key === "product") map.item = col;
      else if (key === "imei" || key === "serial" || key === "serialnumber") map.imei = col;
      else if (key === "sellingprice" || key === "price") map.sellingPrice = col;
      else if (key === "condition" || key === "physicalcondition" || key === "grade") map.condition = col;
      else if (key === "description" || key === "desc" || key === "details") map.description = col;
      else if (key === "sold" || key === "issold") map.sold = col;
      else if (key === "launch" || key === "publish") map.launch = col;
      else if (key === "syncstatus" || key === "status") map.syncStatus = col;
    });
  });

  return map;
}

/**
 * Adds "Launch" (checkbox) and "Sync Status" columns if they don't exist yet.
 */
function setupColumns() {
  const sheet = getTargetSheet();
  let colMap = getColumnMap(sheet);
  let nextCol = sheet.getLastColumn() + 1;
  const hRow = colMap.headerRow;

  if (!colMap.condition) {
    sheet.getRange(hRow, nextCol).setValue("Condition").setFontWeight("bold");
    colMap.condition = nextCol;
    nextCol++;
  }

  if (!colMap.launch) {
    sheet.getRange(hRow, nextCol).setValue("Launch").setFontWeight("bold");
    const dataRows = Math.max(sheet.getMaxRows() - hRow, 1);
    sheet.getRange(hRow + 1, nextCol, dataRows, 1).insertCheckboxes();
    colMap.launch = nextCol;
    nextCol++;
  }

  if (!colMap.syncStatus) {
    sheet.getRange(hRow, nextCol).setValue("Sync Status").setFontWeight("bold");
    colMap.syncStatus = nextCol;
    nextCol++;
  }

  if (!colMap.sold) {
    sheet.getRange(hRow, nextCol).setValue("Sold").setFontWeight("bold");
    colMap.sold = nextCol;
  }

  // Ensure checkboxes exist below the Sold header even if the header was typed manually
  if (colMap.sold) {
    const dataRows = Math.max(sheet.getMaxRows() - hRow, 1);
    const soldRange = sheet.getRange(hRow + 1, colMap.sold, dataRows, 1);
    const firstValidation = soldRange.getDataValidation();
    if (!firstValidation || firstValidation.getCriteriaType() !== SpreadsheetApp.DataValidationCriteria.CHECKBOX) {
      soldRange.insertCheckboxes();
    }
  }

  SpreadsheetApp.getUi().alert("Columns are ready! Check the Launch box on any row to publish.");
}

/**
 * One-click fix: moves Condition to Col G, Launch to Col H, Sync Status to Col I on Row 2,
 * preserves all checkboxes/statuses, and clips Sync Status so nothing overlaps.
 */
function fixColumnOrder() {
  const sheet = getTargetSheet();
  const colMap = getColumnMap(sheet);
  const hRow = 2;

  // If Launch is currently in Col G (7) and Condition is not in Col G, insert Col G
  if (colMap.launch === 7 && colMap.condition !== 7) {
    sheet.insertColumnBefore(7);
    // Clear old Condition cell if it shifted right (e.g. Col J / 10)
    if (colMap.condition && colMap.condition >= 7) {
      sheet.getRange(hRow, colMap.condition + 1).clearContent();
    }
  } else if (colMap.condition && colMap.condition !== 7) {
    sheet.getRange(hRow, colMap.condition).clearContent();
  }

  // Clear Row 1 G:I headers if present
  sheet.getRange(1, 7, 1, 3).clearContent();

  // Set Row 2 headers: G=Condition, H=Launch, I=Sync Status
  sheet.getRange(hRow, 7).clearDataValidations().setValue("Condition");
  sheet.getRange(hRow, 8).clearDataValidations().setValue("Launch");
  sheet.getRange(hRow, 9).clearDataValidations().setValue("Sync Status");

  // Copy Row 2 header styling from F2 onto G2:I2
  const styleSource = sheet.getRange(hRow, 6);
  styleSource.copyFormatToRange(sheet, 7, 9, hRow, hRow);

  // Clip & widen Sync Status (Col I) so text never overlaps adjacent cells
  const lastRow = Math.max(sheet.getMaxRows(), hRow + 1);
  sheet.getRange(hRow + 1, 9, lastRow - hRow, 1).setWrapStrategy(SpreadsheetApp.WrapStrategy.CLIP);
  sheet.setColumnWidth(9, 260);

  SpreadsheetApp.getUi().alert("Done! Columns are now: G = Condition, H = Launch, I = Sync Status.");
}

/**
 * Programmatically installs the onEdit trigger (avoids duplicate triggers).
 */
function installEditTrigger() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const triggers = ScriptApp.getProjectTriggers();
  const alreadyExists = triggers.some((t) => t.getHandlerFunction() === "handleSheetEdit");

  if (!alreadyExists) {
    ScriptApp.newTrigger("handleSheetEdit")
      .forSpreadsheet(ss)
      .onEdit()
      .create();
  }

  SpreadsheetApp.getUi().alert("Auto-sync trigger installed! Checking any Launch box will now publish automatically.");
}

function getTargetSheet() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  return CONFIG.SHEET_NAME ? ss.getSheetByName(CONFIG.SHEET_NAME) : ss.getActiveSheet();
}

