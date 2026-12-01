package kr.ac.kopo.backendintro.util;
import java.security.SecureRandom;
import java.util.Base64;

public class ApiKeyGenerator {
    private static final SecureRandom SECURE_RANDOM =
        new SecureRandom();
    public static void main(String[] args) {
        byte[] randomBytes = new byte[32];
        SECURE_RANDOM.nextBytes(randomBytes);
        String apiKey =
            "kopo_" +
                Base64.getUrlEncoder()
                    .withoutPadding()
                    .encodeToString(randomBytes);

        System.out.println(apiKey);
    }
}
