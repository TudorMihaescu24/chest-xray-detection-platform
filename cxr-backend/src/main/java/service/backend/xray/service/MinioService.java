package service.backend.xray.service;

import io.minio.GetObjectArgs;
import io.minio.GetPresignedObjectUrlArgs;
import io.minio.MinioClient;
import io.minio.PutObjectArgs;
import io.minio.RemoveObjectArgs;
import io.minio.http.Method;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Qualifier;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;
import service.backend.common.config.MinioConfig;

import java.io.ByteArrayInputStream;
import java.io.InputStream;
import java.util.Base64;
import java.util.UUID;

@Service
public class MinioService {

    @Autowired
    private MinioClient minioClient;

    @Autowired
    @Qualifier("minioPresignClient")
    private MinioClient minioPresignClient;

    @Autowired
    private MinioConfig minioConfig;

    public String uploadImage(MultipartFile file, UUID medicId, String reportId) throws Exception {
        String imagePath = medicId + "/" + reportId + getExtension(file);

        minioClient.putObject(PutObjectArgs.builder()
                .bucket(minioConfig.getBucket())
                .object(imagePath)
                .stream(file.getInputStream(), file.getSize(), -1)
                .contentType(file.getContentType())
                .build());

        return imagePath;
    }

    public String uploadBase64Image(String base64Image, UUID medicId, String reportId) throws Exception {
        byte[] bytes = Base64.getDecoder().decode(base64Image);
        String imagePath = medicId + "/" + reportId + ".png";

        minioClient.putObject(PutObjectArgs.builder()
                .bucket(minioConfig.getBucket())
                .object(imagePath)
                .stream(new ByteArrayInputStream(bytes), bytes.length, -1)
                .contentType("image/png")
                .build());

        return imagePath;
    }

    public InputStream getImage(String objectName) throws Exception {
        return minioClient.getObject(GetObjectArgs.builder()
                .bucket(minioConfig.getBucket())
                .object(objectName)
                .build());
    }

    public String getPresignedUrl(String objectName) throws Exception {
        return minioPresignClient.getPresignedObjectUrl(
                GetPresignedObjectUrlArgs.builder()
                        .bucket(minioConfig.getBucket())
                        .object(objectName)
                        .method(Method.GET)
                        .expiry(1, java.util.concurrent.TimeUnit.HOURS)
                        .build()
        );
    }

    public void deleteImage(String objectName) throws Exception {
        minioClient.removeObject(RemoveObjectArgs.builder()
                .bucket(minioConfig.getBucket())
                .object(objectName)
                .build());
    }

    public String getExtension(MultipartFile file){
        String orig = file.getOriginalFilename();
        if(orig != null && orig.contains("."))
        {
            return orig.substring(orig.lastIndexOf('.'));
        }
        return ".png";
    }
}
