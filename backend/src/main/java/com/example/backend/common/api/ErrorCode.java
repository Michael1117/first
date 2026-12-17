package com.example.backend.common.api;

import org.springframework.http.HttpStatus;

public enum ErrorCode {

    SUCCESS(0, HttpStatus.OK, "success"),
    VALIDATION_ERROR(40000, HttpStatus.BAD_REQUEST, "参数校验失败"),
    NOT_FOUND(40400, HttpStatus.NOT_FOUND, "接口不存在"),
    INTERNAL_ERROR(50000, HttpStatus.INTERNAL_SERVER_ERROR, "服务器内部错误");

    private final int code;
    private final HttpStatus httpStatus;
    private final String message;

    ErrorCode(int code, HttpStatus httpStatus, String message) {
        this.code = code;
        this.httpStatus = httpStatus;
        this.message = message;
    }

    public int code() {
        return code;
    }

    public HttpStatus httpStatus() {
        return httpStatus;
    }

    public String message() {
        return message;
    }
}
