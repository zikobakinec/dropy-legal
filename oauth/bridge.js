// OAuth return page for the Dropy app's "Instagram-ı qoş" / "Facebook-u qoş".
//
// Meta only accepts https:// redirect URIs, so Meta sends the store owner
// here after they approve, with ?code=&state= (or ?error=...) appended. This
// page's only job is to hand those back to the app through its own
// endirim:// scheme — the app's in-app browser is waiting for exactly that
// URL, closes itself, and sends the code to our server, which exchanges it
// for a token. The code alone is useless without the app secret, and only
// the known OAuth parameters are forwarded.
(function () {
  var platform = document.body.getAttribute("data-platform");
  var params = new URLSearchParams(window.location.search);
  var forwarded = new URLSearchParams();
  ["code", "state", "error", "error_reason", "error_description"].forEach(function (key) {
    var value = params.get(key);
    if (value) forwarded.set(key, value);
  });

  var heading = document.getElementById("heading");
  var message = document.getElementById("message");
  var errorBox = document.getElementById("error");
  var spinner = document.getElementById("spinner");
  var back = document.getElementById("back");

  // Azerbaijani only when the phone itself is in Azerbaijani; English
  // otherwise (Meta App Review watches this page in an English screencast).
  var name = platform === "facebook" ? "Facebook" : "Instagram";
  var az = /^az/i.test(navigator.language || "");
  var text = az
    ? {
        heading: "Dropy tətbiqinə qayıdırsınız…",
        message: name + " qoşulması tamamlanır, bir neçə saniyə gözləyin.",
        back: "Tətbiqə qayıt",
        directHeading: "Bu səhifə birbaşa açılmır",
        directMessage: "Dropy tətbiqində mağazanızı Instagram və ya Facebook-a qoşanda avtomatik bura yönləndirilirsiniz.",
        cancelHeading: "Qoşulma ləğv edildi",
        cancelMessage: "Tətbiqə qayıdıb yenidən cəhd edə bilərsiniz.",
      }
    : {
        heading: "Returning to the Dropy.az app…",
        message: "Finishing the " + name + " connection, please wait a few seconds.",
        back: "Back to the app",
        directHeading: "This page can't be opened directly",
        directMessage: "You are sent here automatically when you connect your store to Instagram or Facebook in the Dropy.az app.",
        cancelHeading: "Connection cancelled",
        cancelMessage: "Go back to the app and try again.",
      };
  document.documentElement.lang = az ? "az" : "en";
  document.title = "Dropy.az — " + name;
  heading.textContent = text.heading;
  message.textContent = text.message;
  back.textContent = text.back;

  if (!forwarded.has("code") && !forwarded.has("error")) {
    spinner.hidden = true;
    heading.textContent = text.directHeading;
    message.textContent = text.directMessage;
    return;
  }

  if (forwarded.has("error")) {
    spinner.hidden = true;
    heading.textContent = text.cancelHeading;
    message.textContent = text.cancelMessage;
    errorBox.textContent = forwarded.get("error_description") || forwarded.get("error");
    errorBox.hidden = false;
  }

  var deepLink = "endirim://" + platform + "-callback?" + forwarded.toString();
  back.href = deepLink;
  back.hidden = false;
  setTimeout(function () {
    window.location.href = deepLink;
  }, 300);
})();
