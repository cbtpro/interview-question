import{_ as s,o as a,c as p,a7 as e}from"./chunks/framework.CawFhvtN.js";const l="/media/RabbitMQ/8ef3ca1f5db5eb.png",b=JSON.parse('{"title":"如何保障消息一定能发送到RabbitMQ","description":"","frontmatter":{"title":"如何保障消息一定能发送到RabbitMQ","tags":["RabbitMQ"]},"headers":[],"relativePath":"posts/article-f77bedea482867.md","filePath":"posts/article-f77bedea482867.md"}'),i={name:"posts/article-f77bedea482867.md"};function t(c,n,r,o,d,u){return a(),p("div",null,[...n[0]||(n[0]=[e('<h1 id="如何保障消息一定能发送到rabbitmq" tabindex="-1">如何保障消息一定能发送到RabbitMQ <a class="header-anchor" href="#如何保障消息一定能发送到rabbitmq" aria-label="Permalink to &quot;如何保障消息一定能发送到RabbitMQ&quot;">​</a></h1><h1 id="典型回答" tabindex="-1">典型回答 <a class="header-anchor" href="#典型回答" aria-label="Permalink to &quot;典型回答&quot;">​</a></h1><p>当我们作为一个消费发送方，如何保证我们给RabbitMQ发送的消息一定能发送成功，如何确保他一定能收到这个消息呢？</p><p>我们知道，RabbitMQ的消息最终时存储在Queue上的，而在Queue之前还要经过Exchange，那么这个过程中就有两个地方可能导致消息丢失。第一个是Producer到Exchange的过程，第二个是Exchange到Queue的过程。</p><p><img src="'+l+`" alt="1693634392644-7843a67d-4fb1-4da9-9809-9b190a1bd035.png"></p><p>为了解决这个问题，有两种方案，一种是通过confirm机制，另外一种是事务机制，因为事务机制并不推荐，这里先介绍Confirm机制。</p><p><a href="./article-8466de53dcd229.html">介绍下RabbitMQ的事务机制</a></p><p>上面两个可能丢失的过程，都可以利用confirm机制，注册回调来监听是否成功。</p><p><strong>Publisher Confirm</strong>是一种机制，用于确保消息已经被Exchange成功接收和处理。一旦消息成功到达Exchange并被处理，RabbitMQ会向消息生产者发送确认信号（ACK）。如果由于某种原因（例如，Exchange不存在或路由键不匹配）消息无法被处理，RabbitMQ会向消息生产者发送否认信号（NACK）。</p><div class="language-plain vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang">plain</span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span>// 启用Publisher Confirms</span></span>
<span class="line"><span>channel.confirmSelect();</span></span>
<span class="line"><span></span></span>
<span class="line"><span>// 设置Publisher Confirms回调</span></span>
<span class="line"><span>channel.addConfirmListener(new ConfirmListener() {</span></span>
<span class="line"><span>    @Override</span></span>
<span class="line"><span>    public void handleAck(long deliveryTag, boolean multiple) throws IOException {</span></span>
<span class="line"><span>        System.out.println(&quot;Message confirmed with deliveryTag: &quot; + deliveryTag);</span></span>
<span class="line"><span>        // 在这里处理消息确认</span></span>
<span class="line"><span>    }</span></span>
<span class="line"><span></span></span>
<span class="line"><span>    @Override</span></span>
<span class="line"><span>    public void handleNack(long deliveryTag, boolean multiple) throws IOException {</span></span>
<span class="line"><span>        System.out.println(&quot;Message not confirmed with deliveryTag: &quot; + deliveryTag);</span></span>
<span class="line"><span>        // 在这里处理消息未确认</span></span>
<span class="line"><span>    }</span></span>
<span class="line"><span>});</span></span></code></pre></div><p><strong>Publisher Returns</strong>机制与Publisher Confirms类似，但用于处理在消息无法路由到任何队列时的情况。当RabbitMQ在无法路由消息时将消息返回给消息生产者，但是如果能正确路由，则不会返回消息。</p><div class="language-plain vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang">plain</span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span>// 启用Publisher Returns</span></span>
<span class="line"><span>channel.addReturnListener(new ReturnListener() {</span></span>
<span class="line"><span>    @Override</span></span>
<span class="line"><span>    public void handleReturn(int replyCode, String replyText, String exchange, String routingKey, AMQP.BasicProperties properties, byte[] body) throws IOException {</span></span>
<span class="line"><span>        System.out.println(&quot;Message returned with replyCode: &quot; + replyCode);</span></span>
<span class="line"><span>        // 在这里处理消息发送到Queue失败的返回</span></span>
<span class="line"><span>    }</span></span>
<span class="line"><span>});</span></span></code></pre></div><p>通过以上方式，我们注册了两个回调监听，用于在消息发送到Exchange或者Queue失败时进行异常处理。<strong>通常我们可以在失败时进行报警或者重试来保障一定能发送成功。</strong></p><p>完整的代码如下：</p><div class="language-plain vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang">plain</span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span>import com.rabbitmq.client.*;</span></span>
<span class="line"><span></span></span>
<span class="line"><span>public class PublisherCallbacksExample {</span></span>
<span class="line"><span></span></span>
<span class="line"><span>    public static void main(String[] args) throws Exception {</span></span>
<span class="line"><span>        ConnectionFactory factory = new ConnectionFactory();</span></span>
<span class="line"><span>        factory.setHost(&quot;localhost&quot;);</span></span>
<span class="line"><span></span></span>
<span class="line"><span>        try (Connection connection = factory.newConnection();</span></span>
<span class="line"><span>             Channel channel = connection.createChannel()) {</span></span>
<span class="line"><span></span></span>
<span class="line"><span>            // 启用Publisher Confirms</span></span>
<span class="line"><span>            channel.confirmSelect();</span></span>
<span class="line"><span></span></span>
<span class="line"><span>            // 设置Publisher Confirms回调</span></span>
<span class="line"><span>            channel.addConfirmListener(new ConfirmListener() {</span></span>
<span class="line"><span>                @Override</span></span>
<span class="line"><span>                public void handleAck(long deliveryTag, boolean multiple) throws IOException {</span></span>
<span class="line"><span>                    System.out.println(&quot;Message confirmed with deliveryTag: &quot; + deliveryTag);</span></span>
<span class="line"><span>                    // 在这里处理消息确认</span></span>
<span class="line"><span>                }</span></span>
<span class="line"><span></span></span>
<span class="line"><span>                @Override</span></span>
<span class="line"><span>                public void handleNack(long deliveryTag, boolean multiple) throws IOException {</span></span>
<span class="line"><span>                    System.out.println(&quot;Message not confirmed with deliveryTag: &quot; + deliveryTag);</span></span>
<span class="line"><span>                    // 在这里处理消息未确认</span></span>
<span class="line"><span>                }</span></span>
<span class="line"><span>            });</span></span>
<span class="line"><span></span></span>
<span class="line"><span>            // 启用Publisher Returns</span></span>
<span class="line"><span>            channel.addReturnListener(new ReturnListener() {</span></span>
<span class="line"><span>                @Override</span></span>
<span class="line"><span>                public void handleReturn(int replyCode, String replyText, String exchange, String routingKey, AMQP.BasicProperties properties, byte[] body) throws IOException {</span></span>
<span class="line"><span>                    System.out.println(&quot;Message returned with replyCode: &quot; + replyCode);</span></span>
<span class="line"><span>                    // 在这里处理消息发送到Queue失败的返回</span></span>
<span class="line"><span>                }</span></span>
<span class="line"><span>            });</span></span>
<span class="line"><span></span></span>
<span class="line"><span>            String exchangeName = &quot;my_exchange&quot;;</span></span>
<span class="line"><span>            String routingKey = &quot;my_routing_key&quot;;</span></span>
<span class="line"><span>            String message = &quot;Hello, RabbitMQ!&quot;;</span></span>
<span class="line"><span></span></span>
<span class="line"><span>            // 发布消息到Exchange</span></span>
<span class="line"><span>            channel.basicPublish(exchangeName, routingKey, true, null, message.getBytes());</span></span>
<span class="line"><span></span></span>
<span class="line"><span>            // 等待Publisher Confirms</span></span>
<span class="line"><span>            if (!channel.waitForConfirms()) {</span></span>
<span class="line"><span>                System.out.println(&quot;Message was not confirmed!&quot;);</span></span>
<span class="line"><span>            }</span></span>
<span class="line"><span></span></span>
<span class="line"><span>            // 关闭通道和连接</span></span>
<span class="line"><span>            channel.close();</span></span>
<span class="line"><span>        }</span></span>
<span class="line"><span>    }</span></span>
<span class="line"><span>}</span></span></code></pre></div><p>另外，这里如果发送到Queue之后，是否一定能持久化下来，是否一定不丢，这就是另外一个话题了。</p><p><a href="./article-d8e4e8d749af34.html">RabbitMQ如何保证消息不丢</a></p><h1 id="" tabindex="-1"><a class="header-anchor" href="#" aria-label="Permalink to &quot;&quot;">​</a></h1>`,18)])])}const g=s(i,[["render",t]]);export{b as __pageData,g as default};
