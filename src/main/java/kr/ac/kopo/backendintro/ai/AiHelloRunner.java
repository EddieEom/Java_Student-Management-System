package kr.ac.kopo.backendintro.ai;
import org.springframework.ai.chat.client.ChatClient;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;
// @Component
public class AiHelloRunner implements CommandLineRunner {
    private final ChatClient chatClient;
    public AiHelloRunner(ChatClient.Builder builder) {
        this.chatClient = builder.build();
    }
    @Override
    public void run(String... args) {
        String answer = chatClient
            .prompt()
            .user("자바의 상속을 초보자에게 두 문장으로 설명해줘.")
            .call()
            .content();
        System.out.println();
        System.out.println("====================================");
        System.out.println("Spring AI 첫 응답");
        System.out.println("====================================");
        System.out.println(answer);
        System.out.println("====================================");
    }
}
