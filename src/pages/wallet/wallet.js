import { renderHeader } from "../../components/header.js";
import { renderNavbar } from "../../components/navbar.js";

document.querySelector("#header").innerHTML = renderHeader();

document.querySelector("#navbar").innerHTML = renderNavbar();
