// FINAL PROJECT SCRIPT
function loadDoc(url, func) {
    let xhttp = new XMLHttpRequest();
    xhttp.onload = function() {
        if (xhttp.status != 200) {
            console.log("Error");

        } else {
            func(xhttp.response);
        }
    }
    xhttp.open("GET", url);
    xhttp.send();
}

function login() {
    let txtUsername = document.getElementById("txtUsername");
    let txtPassword = document.getElementById("txtPassword");
    let chkRemember = document.getElementById("chkRemember");

    let URL = "/clogin?username=" + txtUsername.value + "&password=" + txtPassword.value;

    if (chkRemember.checked) {
        URL += "&remember=yes";
    } else {
        URL += "&remember=no";
    }

    loadDoc(URL, login_response);
}

function login_response(response) {
    let data = JSON.parse(response);
    let result = data["result"];
    if (result != "OK") {
        alert(result);
    } else {
        window.location.replace("/jugglr/home");
    }
}

function register() {
    let txtUsername = document.getElementById("txtUsername");
    let txtPassword = document.getElementById("txtPassword");
    let chkRemember = document.getElementById("chkRemember");

    let URL = "/cregister?username=" + txtUsername.value + "&password=" + txtPassword.value;
    URL += "&remember=yes";

    loadDoc(URL, register_response);
}

function register_response(response) {
    let data = JSON.parse(response)
    let result = data["result"];
    if (result != "OK") {
        alert(result);
    } else {
        window.location.replace("/jugglr/home");
    }
}

function homesetup() {
    loadDoc('/getuser', homesetup_response);
}

function homesetup_response(response) {
    let data = JSON.parse(response);
    let user = data["username"];
    console.log("User taken from homesetup:");
    console.log(user)

    document.getElementById("buttonProfile").innerHTML = "<a href='/jugglr/clown/" + user + "'>" + user + "</a>";
}


function uploadhonk(parent) {
    let xhttp = new XMLHttpRequest();
    xhttp.onload = function() {
        if (xhttp.status != 200) {
            console.log("Error");
        } else {
            upload_honk_response(xhttp.response);
        }
    }

    xhttp.open("POST", "/uploadhonk", true);

    var formData = new FormData();
    formData.append("drafttitle", document.getElementById("drafttitle").value);
    formData.append("drafttext", document.getElementById("drafttext").value);
    formData.append("draftparent", parent);

    let fileInput = document.getElementById("draftfile");
    if (fileInput.files.length > 0) {
        formData.append("draftfile", fileInput.files[0]);
    }

    xhttp.send(formData);
}

function upload_honk_response(response) {
    location.reload();
}

function deletehonk(honkID) {
    let xhttp = new XMLHttpRequest();
    xhttp.onload = function() {
        if (xhttp.status != 200 && xhttp.status != 500) {
            console.log("Error");
            console.log(xhttp.status)
        } else {
            delete_honk_response(xhttp.response);
            console.log("sent request")
        }
    }

    if (confirm("Delete honk?")) {
        xhttp.open("POST", "/deletehonk", true);

        var formData = new FormData();
        formData.append("honkID", honkID);
        xhttp.send(formData);
      }

}

function delete_honk_response(response) {
    location.reload();
}

function listhonks() {
    loadDoc('/listhonks', listhonks_response);
}

function listhonks_response(response) {
    let data = JSON.parse(response);
    let items = data["results"];
    let user = data["user"];

    items.sort(function(a, b) {
        return new Date(b.date) - new Date(a.date);
    });

    let rootItems = items.filter(function(item) {
        return item['parentID'] === 'root';
    });

    rootItems = rootItems.slice(0, 10);

    let temp = "<div class=\"post_container\">";
    for (let i = 0; i < rootItems.length; i++) {
        let item = rootItems[i];

        temp += "<div class=\"honk\"> <a href='/jugglr/clown/" + item['op']+ "' class=\"honkop\">" + item['op'] +
            "</a> <div class=\"honktitle\">" + item['title'] +
            "</div> <div class=\"honktext\">" + item['honkText'] + "</div>";
        if (item['image']) {
            temp += " <img class=\"honkimage\" src=\"https://s3.amazonaws.com/tc76121n/" + item['image'] + "\">";
        }
        temp += "<div class=\"honkdate\">" + item['date'] +
            "</div> <div class=\"honkid\">" + item['honkID'] +
            "</div> <a class=\"honkreply\" href=\"/jugglr/post/" + item['honkID'] + "\">Replies</a>";
        if (user == item['op']) {
            temp += "<button class=\"deletehonk\" onclick=\"deletehonk('" + item['honkID'] + "')\">Delete</button>";
        }
        temp += " </div>";
    }
    temp += "</div>";

    document.getElementById("divResults").innerHTML = temp;
}

// Older version of listhonks response, shows all posts rather than latest 10
// function listhonks_response(response) {
//     let data = JSON.parse(response);
//     let items = data["results"];
//     let user = data["user"];

//     items.sort(function(a,b){
//       return new Date(b.date) - new Date(a.date);
//     });

//     let temp = "<div class=\"post_container\">"
//     for (let i = 0; i < items.length; i++) {
//         if (items[i]['parentID'] != 'root') {
//             continue;
//         }
//         temp += "<div class=\"honk\"> <a href='/jugglr/clown/" + items[i]['op']+ "' class=\"honkop\">" + items[i]['op'] +
//             "</a> <div class=\"honktitle\">" + items[i]['title'] +
//             "</div> <div class=\"honktext\">" + items[i]['honkText'] + "</div>";
//         if (items[i]['image']) {
//             temp += " <img class=\"honkimage\" src=\"https://s3.amazonaws.com/tc76121n/" + items[i]['image'] + "\">";
//         }
//         temp += "<div class=\"honkdate\">" + items[i]['date'] +
//         "</div> <div class=\"honkid\">" + items[i]['honkID'] +
//         "</div> <a class=\"honkreply\" href=\"/jugglr/post/" + items[i]['honkID'] + "\">Replies</a></button>";
//         if (user == items[i]['op']) {
//             temp += "<button class=\"deletehonk\" onclick=\"deletehonk('" + items[i]['honkID'] + "')\">Delete</button>"

//         }
//         temp += " </div>";

//     }
//     temp += "</div>"

//     document.getElementById("divResults").innerHTML = temp;
//     console.log(data["results"])
// }

function openreplies(parentID) {
    URL = "/listhonkreplies/" + parentID
    loadDoc(URL, openreplies_response);
}

function openreplies_response(response) {
    let data = JSON.parse(response);
    let items = data["results"];
    let parent = data["parent"];

    document.getElementById("postuploader").style.setProperty('display', 'none');

    let temp = "<div class=\"post_container\"> <div class=\"honk parenthonk\"> " +
                "<a href='/jugglr/clown/" + parent['op']+ "' class=\"honkop\">" + parent['op'] +
                "</a> <div class=\"honktitle\">" + parent['title'] +
                "</div> <div class=\"honktext\">" + parent['honkText'] + "</div>";
                if (parent['image']) {
                    temp += " <img class=\"honkimage\" src=\"https://s3.amazonaws.com/tc76121n/" + parent['image'] + "\">";
                }
        temp += "<div class=\"honkdate\">" + parent['date'] +
                "</div> <div id=\"parenthonkid\" class=\"honkid\">" + parent['honkID'] +
                "</div> </div>"

    for (let i = 0; i < items.length; i++) {
        temp += "<div class=\"honk\"> <a href='/jugglr/clown/" + items[i]['op']+ "' class=\"honkop\">" + items[i]['op'] +
            "</a> <div class=\"honktitle\">" + items[i]['title'] +
            "</div> <div class=\"honktext\">" + items[i]['honkText'] + "</div>";
        if (items[i]['image']) {
            temp += " <img class=\"honkimage\" src=\"https://s3.amazonaws.com/tc76121n/" + items[i]['image'] + "\">";
        }
        temp += "<div class=\"honkdate\">" + items[i]['date'] +
        "</div> <div class=\"honkid\">" + items[i]['honkID'] + "</div>";
        // if (user == items[i]['op']) {
        //     temp += "<button class=\"deletehonk\" onclick=\"deletehonk()\">Delete</button>"
        // }
        temp += " </div>";

    }
    temp +=  "<div id=\"postuploader\">" +
            "<label for=\"drafttitle\">Reply Title:</label>" +
            "<input type=\"text\" id=\"drafttitle\" name=\"drafttitle\">" +
            "<label for=\"blogtext\">Type anything:</label>" +
            "<input type=\"text\" id=\"drafttext\" name=\"drafttext\">" +
            "<label for=\"draftfile\">Add Image:</label>" +
            "<input type=\"file\" id=\"draftfile\" name=\"file\">" +
            "<button onclick=\"uploadhonk('" + parent['honkID'] + "');\">Reply</button> </div>"
    temp += "</div>"

    document.getElementById("divResults").innerHTML = temp;
    console.log(data)
}

function listuserhonks(user) {
    URL = "/listuserhonks/" + user;
    loadDoc(URL, listhonks_response);
}

function profilesetup(profile) {
    loadDoc('/getuser', profilesetup_response)

}

function profilesetup_response(response) {
    let data = JSON.parse(response);
    let user = data["username"];

    let profile = document.getElementById("profileusername").innerHTML;
    console.log("Profile name found on setup:");
    console.log(profile);

    if (profile == user) {
        document.getElementById("editprofilebtncontainer").innerHTML = "<button id='editprofilebtn' onclick='editprofile();'>Edit profile</button>";
    }

}

function editprofile() {
    editor = document.getElementById("profileeditor");

    if (editor.style.display === "none") {
        editor.style.display = "block";
    } else {
        editor.style.display = "none";

    }
}

function updateprofile(user) {
    let xhttp = new XMLHttpRequest();
    xhttp.onload = function() {
        if (xhttp.status != 200) {
            console.log("Error");
        } else {
            updateprofile_response(xhttp.response);
        }
    }

    xhttp.open("POST", "/updateprofile", true);

    var formData = new FormData();
    formData.append("username", user)
    formData.append("bio", document.getElementById("pfe-bio").value);
    let fileInput = document.getElementById("pfe-pfp");

    if (fileInput.files.length > 0) {
        formData.append("pfp", fileInput.files[0]);
    }

    xhttp.send(formData);
}

function updateprofile_response(response) {
    location.reload();
}

console.log("Script Loaded");