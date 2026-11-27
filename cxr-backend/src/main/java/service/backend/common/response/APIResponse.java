package service.backend.common.response;

import lombok.Getter;
import lombok.Setter;

import java.util.List;

@Getter
@Setter
public class APIResponse<T>{
    private boolean success;
    private String message;
    private T data;
    private int errorCode;
}
