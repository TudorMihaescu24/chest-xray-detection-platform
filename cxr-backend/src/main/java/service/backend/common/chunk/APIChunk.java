package service.backend.common.chunk;

import lombok.Getter;
import lombok.Setter;
import service.backend.common.response.APIResponse;

@Getter
@Setter
public class APIChunk<T> extends APIResponse<T> {
    public ChunkTypes type;
    private Integer statusNo;
    private String statusMessage;
}

