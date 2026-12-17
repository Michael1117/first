package com.example.backend.controller;

import com.example.backend.common.api.ApiResponse;
import com.example.backend.dto.EchoRequest;
import com.example.backend.dto.EchoResponse;
import com.example.backend.service.EchoService;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1")
public class EchoController {

    private final EchoService echoService;

    public EchoController(EchoService echoService) {
        this.echoService = echoService;
    }

    @PostMapping("/echo")
    public ApiResponse<EchoResponse> echo(@Valid @RequestBody EchoRequest request) {
        return ApiResponse.success(echoService.echo(request));
    }
}
