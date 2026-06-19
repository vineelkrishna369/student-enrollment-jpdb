/**
 * Student Enrollment Form controller.
 *
 * Behaviour (per micro-project spec):
 *  - On load / any control click -> empty form, only Roll No enabled & focused,
 *    all other fields + all 3 buttons disabled.
 *  - User types Roll No, leaves the field:
 *      - not found in DB -> enable remaining fields (empty), enable Save + Reset,
 *        focus moves to Full Name.
 *      - found in DB -> fill form with existing data, keep Roll No disabled,
 *        enable remaining fields, enable Update + Reset, focus moves to Full Name.
 *  - Save / Update validate that no field is empty before talking to JPDB.
 *  - Save / Update success -> form returns to the empty "new entry" state.
 */
(() => {
  const els = {
    rollNo: document.getElementById("rollNo"),
    fullName: document.getElementById("fullName"),
    className: document.getElementById("className"),
    birthDate: document.getElementById("birthDate"),
    address: document.getElementById("address"),
    enrollmentDate: document.getElementById("enrollmentDate"),
    btnSave: document.getElementById("btnSave"),
    btnUpdate: document.getElementById("btnUpdate"),
    btnReset: document.getElementById("btnReset"),
    message: document.getElementById("message"),
    rollHint: document.getElementById("rollHint"),
    status: document.getElementById("formStatus")
  };

  const otherFields = [els.fullName, els.className, els.birthDate, els.address, els.enrollmentDate];

  // Maps HTML field -> JPDB column name (per the spec's relation columns).
  const COLS = {
    rollNo: "Roll-No",
    fullName: "Full-Name",
    className: "Class",
    birthDate: "Birth-Date",
    address: "Address",
    enrollmentDate: "Enrollment-Date"
  };

  let currentRecNo = null; // set when an existing record is loaded, used by Update

  function setMessage(text, type) {
    els.message.textContent = text || "";
    els.message.className = "message" + (type ? " " + type : "");
  }

  function setStatus(isExisting) {
    els.status.textContent = isExisting ? "EXISTING RECORD" : "NEW ENTRY";
    els.status.classList.toggle("is-existing", isExisting);
  }

  /** Step-2 of the spec: empty form, only Roll No usable. */
  function resetToStep2() {
    els.rollNo.value = "";
    otherFields.forEach(f => { f.value = ""; f.disabled = true; });

    els.rollNo.disabled = false;
    els.btnSave.disabled = true;
    els.btnUpdate.disabled = true;
    els.btnReset.disabled = true;

    currentRecNo = null;
    setStatus(false);
    setMessage("");
    els.rollHint.textContent = "Enter a roll number and press Tab or Enter to look it up.";
    els.rollNo.focus();
  }

  function fieldsAreValid() {
    if (els.rollNo.value.trim() === "") return false;
    return otherFields.every(f => f.value.trim() !== "");
  }

  function formToJson() {
    return {
      [COLS.fullName]: els.fullName.value.trim(),
      [COLS.className]: els.className.value.trim(),
      [COLS.birthDate]: els.birthDate.value,
      [COLS.address]: els.address.value.trim(),
      [COLS.enrollmentDate]: els.enrollmentDate.value
    };
  }

  function fillFormFromRecord(record) {
    els.fullName.value = record[COLS.fullName] || "";
    els.className.value = record[COLS.className] || "";
    els.birthDate.value = record[COLS.birthDate] || "";
    els.address.value = record[COLS.address] || "";
    els.enrollmentDate.value = record[COLS.enrollmentDate] || "";
  }

  /** Called when the user leaves the Roll No field with a value in it. */
  async function lookupRollNo() {
    const rollNo = els.rollNo.value.trim();
    if (rollNo === "") return;

    setMessage("Checking Roll No " + rollNo + " ...", "busy");
    els.rollNo.disabled = true; // lock while we check

    let result;
    try {
      result = await JPDB.findByKey(COLS.rollNo, rollNo);
    } catch (err) {
      setMessage("Could not reach JsonPowerDB. Check your network / connection token.", "error");
      els.rollNo.disabled = false;
      return;
    }

    if (result.found) {
      // Step: PK exists -> show data, allow Update.
      fillFormFromRecord(result.record);
      currentRecNo = result.recNo;
      otherFields.forEach(f => { f.disabled = false; });
      els.btnUpdate.disabled = false;
      els.btnSave.disabled = true;
      els.btnReset.disabled = false;
      setStatus(true);
      setMessage("Record found. Edit the fields and click Update.", "ok");
      els.rollHint.textContent = "Roll No " + rollNo + " is locked while editing this record.";
    } else {
      // Step: PK does not exist -> allow Save.
      otherFields.forEach(f => { f.value = ""; f.disabled = false; });
      currentRecNo = null;
      els.btnSave.disabled = false;
      els.btnUpdate.disabled = true;
      els.btnReset.disabled = false;
      setStatus(false);
      setMessage("New Roll No. Fill in the remaining fields and click Save.", "ok");
      els.rollHint.textContent = "Roll No " + rollNo + " is locked while you fill the rest of the form.";
    }

    els.fullName.focus();
  }

  async function handleSave() {
    if (!fieldsAreValid()) {
      setMessage("Please fill in every field before saving.", "error");
      return;
    }
    setMessage("Saving ...", "busy");
    els.btnSave.disabled = true;

    const jsonStr = formToJson();
    jsonStr[COLS.rollNo] = els.rollNo.value.trim();

    try {
      const resp = await JPDB.insertRecord(jsonStr);
      if (resp.status === 200) {
        resetToStep2();
        setMessage("Saved. Roll No " + jsonStr[COLS.rollNo] + " added to STUDENT-TABLE.", "ok");
      } else {
        setMessage(resp.message || "Save failed.", "error");
        els.btnSave.disabled = false;
      }
    } catch (err) {
      setMessage("Could not reach JsonPowerDB. Check your network / connection token.", "error");
      els.btnSave.disabled = false;
    }
  }

  async function handleUpdate() {
    if (!fieldsAreValid()) {
      setMessage("Please fill in every field before updating.", "error");
      return;
    }
    if (currentRecNo === null) {
      setMessage("No record loaded to update.", "error");
      return;
    }
    setMessage("Updating ...", "busy");
    els.btnUpdate.disabled = true;

    const jsonStr = formToJson();
    const rollNo = els.rollNo.value.trim();

    try {
      const resp = await JPDB.updateRecord(currentRecNo, jsonStr);
      if (resp.status === 200) {
        resetToStep2();
        setMessage("Updated. Roll No " + rollNo + " saved.", "ok");
      } else {
        setMessage(resp.message || "Update failed.", "error");
        els.btnUpdate.disabled = false;
      }
    } catch (err) {
      setMessage("Could not reach JsonPowerDB. Check your network / connection token.", "error");
      els.btnUpdate.disabled = false;
    }
  }

  // --- Wiring ---
  els.rollNo.addEventListener("blur", lookupRollNo);
  els.rollNo.addEventListener("keydown", (e) => {
    if (e.key === "Enter") { e.preventDefault(); els.rollNo.blur(); }
  });

  els.btnSave.addEventListener("click", handleSave);
  els.btnUpdate.addEventListener("click", handleUpdate);
  els.btnReset.addEventListener("click", resetToStep2);

  window.addEventListener("DOMContentLoaded", resetToStep2);
})();
