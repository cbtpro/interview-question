import{_ as s,o as a,c as p,a7 as e}from"./chunks/framework.CawFhvtN.js";const h=JSON.parse('{"title":"RabbitMQ如何实现消费端限流","description":"","frontmatter":{"title":"RabbitMQ如何实现消费端限流","tags":["RabbitMQ"]},"headers":[],"relativePath":"posts/article-f0c026ec8dd0e3.md","filePath":"posts/article-f0c026ec8dd0e3.md"}'),l={name:"posts/article-f0c026ec8dd0e3.md"};function i(t,n,c,o,r,d){return a(),p("div",null,[...n[0]||(n[0]=[e(`<h1 id="rabbitmq如何实现消费端限流" tabindex="-1">RabbitMQ如何实现消费端限流 <a class="header-anchor" href="#rabbitmq如何实现消费端限流" aria-label="Permalink to &quot;RabbitMQ如何实现消费端限流&quot;">​</a></h1><h1 id="典型回答" tabindex="-1">典型回答 <a class="header-anchor" href="#典型回答" aria-label="Permalink to &quot;典型回答&quot;">​</a></h1><p>什么是消费端限流，这是一种保护消费者的手段，假如说，现在是业务高峰期了，消息有大量堆积，导致MQ消费者需要不断地进行消息消费，很容易被打挂，甚至重启之后还是会被大量消息涌入，继续被打挂。</p><p>为了解决这个问题，RabbitMQ提供了basicQos的方式来实现消费端限流。我们可以在消费者端指定最大的未确认消息数，当达到这个限制时，RabbitMQ将不再推送新的消息给消费者，直到有一些消息得到确认。</p><p>想要实现这个功能，首先需要把自动提交关闭。</p><div class="language-plain vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang">plain</span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span>channel.basicConsume(queueName, false, consumer);</span></span></code></pre></div><p>接着进行限流配置：</p><div class="language-plain vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang">plain</span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span>/**</span></span>
<span class="line"><span>  * 限流设置:  </span></span>
<span class="line"><span>	*	prefetchSize：每条消息大小的设置，0是无限制</span></span>
<span class="line"><span>  * prefetchCount:标识每次推送多少条消息</span></span>
<span class="line"><span>  * global:false标识channel级别的  true:标识消费者级别的</span></span>
<span class="line"><span>  */</span></span>
<span class="line"><span> channel.basicQos(0,10,false);</span></span></code></pre></div><p>如以上配置，可以实现消费者在处理完一条消息后，才会获取下一条消息。</p><p>然后再在消费者处理完一条消息之后，手动发送确认消息给到RabbitMQ，这样就可以拉取下一条消息了：</p><div class="language-plain vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang">plain</span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span>channel.basicAck(deliveryTag, false); // 发送确认</span></span></code></pre></div><p>完整代码如下：</p><div class="language-plain vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang">plain</span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span>import com.rabbitmq.client.*;</span></span>
<span class="line"><span></span></span>
<span class="line"><span>public class ConsumerWithFlowControl {</span></span>
<span class="line"><span>    private static final String QUEUE_NAME = &quot;my_queue&quot;;</span></span>
<span class="line"><span>    private static final String HOST = &quot;localhost&quot;;</span></span>
<span class="line"><span></span></span>
<span class="line"><span>    public static void main(String[] args) throws Exception {</span></span>
<span class="line"><span>        ConnectionFactory factory = new ConnectionFactory();</span></span>
<span class="line"><span>        factory.setHost(HOST);</span></span>
<span class="line"><span></span></span>
<span class="line"><span>        try (Connection connection = factory.newConnection();</span></span>
<span class="line"><span>             Channel channel = connection.createChannel()) {</span></span>
<span class="line"><span>            // 声明队列</span></span>
<span class="line"><span>            channel.queueDeclare(QUEUE_NAME, false, false, false, null);</span></span>
<span class="line"><span></span></span>
<span class="line"><span>            // 设置消费者限流，每次只获取一条消息</span></span>
<span class="line"><span>            int prefetchCount = 1;</span></span>
<span class="line"><span>            channel.basicQos(prefetchCount);</span></span>
<span class="line"><span></span></span>
<span class="line"><span>            // 创建消费者</span></span>
<span class="line"><span>            DefaultConsumer consumer = new DefaultConsumer(channel) {</span></span>
<span class="line"><span>                @Override</span></span>
<span class="line"><span>                public void handleDelivery(String consumerTag, Envelope envelope, AMQP.BasicProperties properties, byte[] body) throws IOException {</span></span>
<span class="line"><span>                    String message = new String(body, &quot;UTF-8&quot;);</span></span>
<span class="line"><span>                    System.out.println(&quot;Received: &quot; + message);</span></span>
<span class="line"><span></span></span>
<span class="line"><span>                    // 模拟消息处理耗时</span></span>
<span class="line"><span>                    try {</span></span>
<span class="line"><span>                        Thread.sleep(1000);</span></span>
<span class="line"><span>                    } catch (InterruptedException e) {</span></span>
<span class="line"><span>                        Thread.currentThread().interrupt();</span></span>
<span class="line"><span>                    }</span></span>
<span class="line"><span></span></span>
<span class="line"><span>                    // 发送消息确认</span></span>
<span class="line"><span>                    channel.basicAck(envelope.getDeliveryTag(), false);</span></span>
<span class="line"><span>                }</span></span>
<span class="line"><span>            };</span></span>
<span class="line"><span></span></span>
<span class="line"><span>            // 指定队列，并关闭自动确认</span></span>
<span class="line"><span>            channel.basicConsume(QUEUE_NAME, false, consumer);</span></span>
<span class="line"><span></span></span>
<span class="line"><span>           </span></span>
<span class="line"><span>        }</span></span>
<span class="line"><span>    }</span></span>
<span class="line"><span>}</span></span></code></pre></div>`,13)])])}const b=s(l,[["render",i]]);export{h as __pageData,b as default};
