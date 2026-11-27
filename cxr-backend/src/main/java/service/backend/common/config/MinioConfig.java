package service.backend.common.config;

import io.minio.MinioClient;
import lombok.Getter;
import lombok.Setter;
import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.context.annotation.Primary;

@Configuration
@ConfigurationProperties(prefix = "minio")
@Getter
@Setter
public class MinioConfig {
    private String url = "http://localhost:9000";
    // Host the browser can reach; presigned URLs are signed over it
    private String publicUrl = "http://localhost:9000";
    private String accessKey = "secret";
    private String secretKey = "secret";
    private String bucket = "xray";

    @Bean
    @Primary
    public MinioClient minioClient() {
        return MinioClient.builder()
                .endpoint(url)
                .credentials(accessKey, secretKey)
                .build();
    }

    @Bean
    public MinioClient minioPresignClient() {
        // region must be pinned: without it the client calls the endpoint to
        // look up the bucket region, and publicUrl is not reachable from
        // inside the container
        return MinioClient.builder()
                .endpoint(publicUrl)
                .credentials(accessKey, secretKey)
                .region("us-east-1")
                .build();
    }
}
