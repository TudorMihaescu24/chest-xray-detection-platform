package service.backend.common.chunk;

import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.web.servlet.mvc.method.annotation.ResponseBodyEmitter;
import service.backend.common.exceptions.JsonProcessingException;
import tools.jackson.databind.ObjectMapper;

import java.io.IOException;

public class ChunkUtil {
    private static <T> APIChunk<T> buildChunk(boolean success, ChunkTypes type, Integer statusNo, String statusMessage, String message, T data,  int errorCode) {
        APIChunk<T> chunk = new APIChunk<>();
        chunk.setSuccess(success);
        chunk.setType(type);
        chunk.setStatusNo(statusNo);
        chunk.setStatusMessage(statusMessage);
        chunk.setMessage(message);
        chunk.setData(data);
        chunk.setErrorCode(errorCode);
        return chunk;
    }

    public static void sendStatus(ResponseBodyEmitter emitter, Integer statusNo, String statusMessage) throws IOException {
        sendChunk(emitter, buildChunk(true, ChunkTypes.STATUS, statusNo, statusMessage, null, null,  0));
    }

    public static <T> void sendResult(ResponseBodyEmitter emitter, T data, String message) throws IOException {
        try {
            sendChunk(emitter, buildChunk(true, ChunkTypes.RESULT, null, null, message, data, 0));
            emitter.complete();
        } catch (IOException e) {
            emitter.completeWithError(e);
        }
    }

    public static void sendError(ResponseBodyEmitter emitter, String message, HttpStatus status) throws IOException {
        try {
            sendChunk(emitter, buildChunk(false, ChunkTypes.ERROR, -1, null, message, null, status.value()));
            emitter.complete();
        } catch (IOException e) {
            emitter.completeWithError(e);
        }
    }

    private static <T> void sendChunk(ResponseBodyEmitter emitter, APIChunk<T> chunk) throws IOException {
        try {
            ObjectMapper mapper = new ObjectMapper();
            String line = mapper.writeValueAsString(chunk) + "\n";
            emitter.send(line, MediaType.APPLICATION_NDJSON);
        } catch (JsonProcessingException e) {
            emitter.completeWithError(e);
            throw e;
        }
    }
}
