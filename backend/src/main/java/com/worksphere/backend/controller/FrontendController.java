package com.worksphere.backend.controller;

import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.GetMapping;

@Controller
public class FrontendController {

    @GetMapping({
        "/login",
        "/register",
        "/dashboard",
        "/employees"
    })
    public String forwardToFrontend() {
        return "forward:/index.html";
    }
}