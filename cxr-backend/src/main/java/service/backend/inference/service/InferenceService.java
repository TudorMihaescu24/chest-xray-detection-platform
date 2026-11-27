package service.backend.inference.service;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.ParameterizedTypeReference;
import org.springframework.http.HttpStatusCode;
import org.springframework.http.MediaType;
import org.springframework.http.client.JdkClientHttpRequestFactory;
import org.springframework.stereotype.Service;
import org.springframework.util.LinkedMultiValueMap;
import org.springframework.util.MultiValueMap;
import org.springframework.web.client.RestClient;
import org.springframework.web.multipart.MultipartFile;
import service.backend.detection.dto.DetectionDTO;
import service.backend.inference.dto.InferenceRequestDTO;
import service.backend.inference.dto.PreprocessResponseDTO;

import java.io.IOException;
import java.net.http.HttpClient;
import java.nio.charset.StandardCharsets;
import java.util.Set;

@Service
public class InferenceService {

    private static final Set<String> YOLO_MODELS = Set.of("yolo11l", "yolo26l");

    private final RestClient preprocessClient;
    private final RestClient yoloClient;
    private final RestClient detectron2Client;

    public InferenceService(
            @Value("${python.preprocess.url}") String preprocessUrl,
            @Value("${python.yolo.url}") String yoloUrl,
            @Value("${python.detectron2.url}") String detectron2Url
    ) {
        JdkClientHttpRequestFactory factory = new JdkClientHttpRequestFactory(
                HttpClient.newBuilder().version(HttpClient.Version.HTTP_1_1).build()
        );
        this.preprocessClient  = RestClient.builder().baseUrl(preprocessUrl).requestFactory(factory).build();
        this.yoloClient        = RestClient.builder().baseUrl(yoloUrl).requestFactory(factory).build();
        this.detectron2Client  = RestClient.builder().baseUrl(detectron2Url).requestFactory(factory).build();
    }

    public PreprocessResponseDTO preprocess(MultipartFile file) throws IOException {
        MultiValueMap<String, Object> body = new LinkedMultiValueMap<>();
        body.add("image", file.getResource());
        return preprocessClient.post()
                .uri("/preprocess")
                .contentType(MediaType.MULTIPART_FORM_DATA)
                .body(body)
                .retrieve()
                .onStatus(HttpStatusCode::isError, (req, res) -> {
                    String err = new String(res.getBody().readAllBytes(), StandardCharsets.UTF_8);
                    throw new RuntimeException("Preprocess error (" + res.getStatusCode().value() + "): " + err);
                })
                .body(new ParameterizedTypeReference<>() {});
    }

    public DetectionDTO detect(String base64Image, String model) {
        boolean isYolo = YOLO_MODELS.contains(model);
        RestClient client  = isYolo ? yoloClient : detectron2Client;
        String endpoint    = isYolo ? "/inference-yolo" : "/inference-detectron2";

        return client.post()
                .uri(endpoint)
                .contentType(MediaType.APPLICATION_JSON)
                .body(new InferenceRequestDTO(base64Image, model))
                .retrieve()
                .onStatus(HttpStatusCode::isError, (req, res) -> {
                    String err = new String(res.getBody().readAllBytes(), StandardCharsets.UTF_8);
                    throw new RuntimeException("Detection error (" + res.getStatusCode().value() + "): " + err);
                })
                .body(new ParameterizedTypeReference<>() {});
    }
}
