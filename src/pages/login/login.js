import { getStorage, setStorage } from "../../utils/storage.js"

const email = document.getElementById('emailInput')
const password = document.getElementById('passwordInput')
const btnSingIn = document.getElementsByClassName('btnSingIn')[0]
const checkbox = document.getElementById('checkbox')

function checkInputs() {
  if (email.value !== "" && password.value !== "") {
    btnSingIn.classList.remove("bg-gray-400")
    btnSingIn.classList.add("bg-black")
  }
}

email.addEventListener("input", checkInputs)
password.addEventListener("input", checkInputs)

btnSingIn.addEventListener("click", function () {

  

if (email.value === "nsart75@gmail.com" && password.value === "123456") {
  setStorage("isLoggedIn", "true")

} else{
  setStorage("isLoggedIn", "false")
}

  if (checkbox.checked) {
    setStorage("email", email.value)
    setStorage("password", password.value)
   
  }

   let isLoggedIn = getStorage("isLoggedIn")

   const targetPage = isLoggedIn
    ? "/src/pages/home/home.html"
    : "/src/pages/login/login.html";
    setTimeout(() => {
    window.location.href = targetPage;
  }, 3000); 

 

  console.log(isLoggedIn)
  console.log(localStorage)

})
