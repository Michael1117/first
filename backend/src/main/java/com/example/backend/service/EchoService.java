package com.example.backend.service;

import com.example.backend.dto.EchoRequest;
import com.example.backend.dto.EchoResponse;
import org.springframework.stereotype.Service;

@Service
public class EchoService {

    public EchoResponse echo(EchoRequest request) {
        return new EchoResponse(request.message());
    }
}
