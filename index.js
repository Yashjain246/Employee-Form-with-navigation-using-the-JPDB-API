const connToken = "90934558|-31949210423118502|90959067";
const jpdbBaseURL = "http://api.login2explore.com:5577";
const jpdbIRL = "/api/irl";
const jpdbIML = "/api/iml";
const empDBName = "EMP-DB";
const empRelationName = "EmpData";

setBaseUrl(jpdbBaseURL);

function disableNav(ctrl) {
    $("#first").prop("disabled", ctrl);
    $("#prev").prop("disabled", ctrl);
    $("#next").prop("disabled", ctrl);
    $("#last").prop("disabled", ctrl);
}

function disableCtrl(ctrl) {
    $("#new").prop("disabled", ctrl);
    $("#save").prop("disabled", ctrl);
    $("#edit").prop("disabled", ctrl);
    $("#change").prop("disabled", ctrl);
    $("#reset").prop("disabled", ctrl);
}

function disableForm(ctrl) {
    $("#empid").prop("disabled", ctrl);
    $("#empname").prop("disabled", ctrl);
    $("#empsal").prop("disabled", ctrl);
    $("#hra").prop("disabled", ctrl);
    $("#da").prop("disabled", ctrl);
    $("#deduct").prop("disabled", ctrl);
}

function initEmpForm() {
    localStorage.removeItem("first_rec_no");
    localStorage.removeItem("last_rec_no");
    localStorage.removeItem("rec_no");
    console.log("init form done");
}

function showData(jsonObj) {
    if (jsonObj.status === 400) {
        return;
    }
    var data = (JSON.parse(jsonObj.data)).record;
    setCurrRecNo2LS(jsonObj);

    $('#empid').val(data.id);
    $('#empname').val(data.name);
    $('#empsal').val(data.salary);
    $('#hra').val(data.hra);
    $('#da').val(data.da);
    $('#deduct').val(data.deduction);

    disableNav(false);
    disableForm(true);

    $('#save').prop('disabled', true);
    $('#change').prop('disabled', true);
    $('#reset').prop('disabled', true);

    $('#new').prop('disabled', false);
    $('#edit').prop('disabled', false);

    if (getCurrRecNoFromLS() === getLastRecNoFromLS()) {
        $('#next').prop('disabled', true);
        $('#last').prop('disabled', true);
    }

    if (getCurrRecNoFromLS() === getFirstRecNoFromLS()) {
        $('#prev').prop('disabled', true);
        $('#first').prop('disabled', true);
    }
}

function getEmpById() {
    var empIdVal = $("#empid").val();
    if (empIdVal === "") {
        return;
    }
    var jsonStr = {
        id: empIdVal
    };
    var getRequest = createGET_BY_KEYRequest(connToken, empDBName, empRelationName, JSON.stringify(jsonStr));
    jQuery.ajaxSetup({ async: false });
    var result = executeCommand(getRequest, jpdbIRL);
    jQuery.ajaxSetup({ async: true });

    if (result.status === 200) {
        showData(result);
    } else {
        disableForm(false); 
        makeDataFormEmpty(); 
        $("#empid").val(empIdVal); 
        $("#empname").focus(); 
        
        disableNav(true);
        disableCtrl(true);
        $("#save").prop("disabled", false);
        $("#reset").prop("disabled", false);
    }
}

function newForm() {
    makeDataFormEmpty();
    disableForm(false);
    $("#empid").focus();
    disableNav(true);
    disableCtrl(true);
    $("#save").prop("disabled", false);
    $("#reset").prop("disabled", false);
}

function makeDataFormEmpty() {
    $("#empid").val("");
    $("#empname").val("");
    $("#empsal").val("");
    $("#hra").val("");
    $("#da").val("");
    $("#deduct").val("");
}

function validateData() {
    var empId, empName, salary, hra, da, deduct;
    empId = $("#empid").val();
    empName = $("#empname").val();
    salary = $("#empsal").val();
    hra = $("#hra").val();
    da = $("#da").val();
    deduct = $("#deduct").val();

    if (empId === "") {
        alert("Employee ID missing");
        $("#empid").focus();
        return "";
    }
    if (empName === "") {
        alert("Employee Name missing");
        $("#empname").focus();
        return "";
    }
    if (salary === "") {
        alert("Salary missing");
        $("#empsal").focus();
        return "";
    }
    if (hra === "") {
        alert("HRA missing");
        $("#hra").focus();
        return "";
    }
    if (da === "") {
        alert("DA missing");
        $("#da").focus();
        return "";
    }
    if (deduct === "") {
        alert("Deduction missing");
        $("#deduct").focus();
        return "";
    }

    var jsonStrObj = {
        id: empId,
        name: empName,
        salary: salary,
        hra: hra,
        da: da,
        deduction: deduct,
    };
    return JSON.stringify(jsonStrObj);
}

function saveData() {
    var jsonStrObj = validateData();
    if (jsonStrObj === "") {
        return;
    }

    var putRequest = createPUTRequest(connToken, jsonStrObj, empDBName, empRelationName);
    jQuery.ajaxSetup({async: false});
    var jsonObj = executeCommand(putRequest, jpdbIML);
    jQuery.ajaxSetup({async: true});
    
    if(isNoRecordPresentLS()) {
        setFirstRecNo2LS(jsonObj);
    }
    setLastRecNo2LS(jsonObj);
    setCurrRecNo2LS(jsonObj);
    resetForm();
}

function resetForm() {
    disableCtrl(true);
    disableNav(false);

    var getCurRequest = createGET_BY_RECORDRequest(connToken, empDBName, empRelationName, getCurrRecNoFromLS());
    jQuery.ajaxSetup({async: false});
    var result = executeCommand(getCurRequest, jpdbIRL);
    showData(result);
    jQuery.ajaxSetup({async: true});

    if (isOnlyOneRecordPresent() || isNoRecordPresentLS()) {
        disableNav(true);
    }

    $('#new').prop('disabled', false);
    if (isNoRecordPresentLS()) {
        makeDataFormEmpty();
        $('#edit').prop('disabled', true);
    } else {
        $('#edit').prop('disabled', false);
    }
    disableForm(true);
}

function editData() {
    disableForm(false);
    $("#empid").prop("disabled", true);
    $("#empname").focus();
    disableNav(true);
    disableCtrl(true);
    $("#change").prop("disabled", false);
    $("#reset").prop("disabled", false);
}

function changeData() {
    var jsonChg = validateData();
    var updateRequest = createUPDATERecordRequest(connToken, jsonChg, empDBName, empRelationName, getCurrRecNoFromLS());
    jQuery.ajaxSetup({async: false});
    var jsonObj = executeCommand(updateRequest, jpdbIML);
    jQuery.ajaxSetup({async: true});
    console.log(jsonObj);
    resetForm();
    $('#empid').focus();
}

function isNoRecordPresentLS() {
    if (getFirstRecNoFromLS() === "0" && getLastRecNoFromLS() === "0") {
        return true;
    }
    return false;
}

function getFirst() {
    var getFirstRequest = createFIRST_RECORDRequest(connToken, empDBName, empRelationName);
    jQuery.ajaxSetup({ async: false });
    var result = executeCommand(getFirstRequest, jpdbIRL);
    setFirstRecNo2LS(result);
    showData(result);
    jQuery.ajaxSetup({ async: true });
}

function getPrev() {
    var currRec = getCurrRecNoFromLS();
    if (currRec === '1') {
       return;
    }
    var getPrevRequest = createPREV_RECORDRequest(connToken, empDBName, empRelationName, currRec);
    jQuery.ajaxSetup({async: false});
    var result = executeCommand(getPrevRequest, jpdbIRL);
    showData(result);
    jQuery.ajaxSetup({async: true});
}

function getNext() {
    var currRec = getCurrRecNoFromLS();
    if (currRec === getLastRecNoFromLS()) {
        return;
    }
    var getNextRequest = createNEXT_RECORDRequest(connToken, empDBName, empRelationName, currRec);
    jQuery.ajaxSetup({ async: false });
    var result = executeCommand(getNextRequest, jpdbIRL);
    showData(result);
    jQuery.ajaxSetup({ async: true });
}

function getLast() {
    var getLastRequest = createLAST_RECORDRequest(connToken, empDBName, empRelationName);
    jQuery.ajaxSetup({ async: false });
    var result = executeCommand(getLastRequest, jpdbIRL);
    setLastRecNo2LS(result);
    showData(result);
    jQuery.ajaxSetup({ async: true });
}

function setFirstRecNo2LS(jsonObj) {
    var data = JSON.parse(jsonObj.data);
    if (data.rec_no === undefined) {
        localStorage.setItem("first_rec_no", "0");
    } else {
        localStorage.setItem("first_rec_no", data.rec_no);
    }
}

function getFirstRecNoFromLS() {
    return localStorage.getItem("first_rec_no");
}

function setLastRecNo2LS(jsonObj) {
    var data = JSON.parse(jsonObj.data);
    if (data.rec_no === undefined) {
        localStorage.setItem("last_rec_no", "0");
    } else {
        localStorage.setItem("last_rec_no", data.rec_no);
    }
}

function getLastRecNoFromLS() {
    return localStorage.getItem("last_rec_no");
}

function setCurrRecNo2LS(jsonObj) {
    var data = JSON.parse(jsonObj.data);
    localStorage.setItem("rec_no", data.rec_no);
}

function getCurrRecNoFromLS() {
    return localStorage.getItem("rec_no");
}

function isOnlyOneRecordPresent() {
    if (isNoRecordPresentLS()) {
        return false;
    }
    if (getFirstRecNoFromLS() === getLastRecNoFromLS()) {
        return true;
    }
    return false;
}

function checkForNoOrOneRecord() {
    if (isNoRecordPresentLS()) {
        disableForm(true);
        disableNav(true);
        disableCtrl(true);
        $("#new").prop("disabled", false);
        return;
    }
    if (isOnlyOneRecordPresent()) {
        disableForm(true);
        disableNav(true);
        disableCtrl(true);
        $("#new").prop("disabled", false);
        $("#edit").prop("disabled", false);
        return;
    }
}

initEmpForm();
getFirst();
getLast();
checkForNoOrOneRecord();