import{_ as n,o as s,c as e,a7 as p}from"./chunks/framework.CawFhvtN.js";const l="/media/RabbitMQ/4aece94a6b45fe.png",g=JSON.parse('{"title":"什么是RabbitMQ的死信队列？","description":"","frontmatter":{"title":"什么是RabbitMQ的死信队列？","tags":["RabbitMQ"]},"headers":[],"relativePath":"posts/article-e9fa1dfeb9f6eb.md","filePath":"posts/article-e9fa1dfeb9f6eb.md"}'),i={name:"posts/article-e9fa1dfeb9f6eb.md"};function t(c,a,r,o,u,d){return s(),e("div",null,[...a[0]||(a[0]=[p('<h1 id="什么是rabbitmq的死信队列" tabindex="-1">什么是RabbitMQ的死信队列？ <a class="header-anchor" href="#什么是rabbitmq的死信队列" aria-label="Permalink to &quot;什么是RabbitMQ的死信队列？&quot;">​</a></h1><h1 id="典型回答" tabindex="-1">典型回答 <a class="header-anchor" href="#典型回答" aria-label="Permalink to &quot;典型回答&quot;">​</a></h1><p>RabbitMQ的死信队列（Dead Letter Queue，简称DLQ）是一种用于处理消息处理失败或无法路由的消息的机制。它允许将无法被正常消费的消息重新路由到另一个队列，以便稍后进行进一步的处理、分析或排查问题。</p><p>当消息队列里面的消息出现以下几种情况时，就可能会被称为&quot;死信&quot;：</p><ol><li>消息处理失败：当消费者由于代码错误、消息格式不正确、业务规则冲突等原因无法成功处理一条消息时，这条消息可以被标记为死信。</li><li>消息过期：在RabbitMQ中，消息可以设置过期时间。如果消息在规定的时间内没有被消费，它可以被认为是死信并被发送到死信队列。</li><li>消息被拒绝：当消费者明确拒绝一条消息时，它可以被标记为死信并发送到死信队列。拒绝消息的原因可能是消息无法处理，或者消费者认为消息不符合处理条件。</li><li>消息无法路由：当消息不能被路由到任何队列时，例如，没有匹配的绑定关系或路由键时，消息可以被发送到死信队列。</li></ol><p><img src="'+l+`" alt="1693626681115-affdb40a-bbe2-4664-a046-a254a1893d66.png"></p><p>当消息变成&quot;死信&quot;之后，如果配置了死信队列，它将被发送到死信交换机，死信交换机将死信投递到一个队列上，这个队列就是死信队列。但是如果没有配置死信队列，那么这个消息将被丢弃。</p><p>RabbitMQ的死信队列其实有很多作用，比如我们可以借助他实现延迟消息，进而实现订单的到期关闭，超时关单等业务逻辑。</p><p><a href="./article-6c93b7d770dfbf.html">rabbitMQ如何实现延迟消息？</a></p><h1 id="扩展知识" tabindex="-1">扩展知识 <a class="header-anchor" href="#扩展知识" aria-label="Permalink to &quot;扩展知识&quot;">​</a></h1><h2 id="配置死信队列" tabindex="-1">配置死信队列 <a class="header-anchor" href="#配置死信队列" aria-label="Permalink to &quot;配置死信队列&quot;">​</a></h2><p>在RabbitMQ中，死信队列通常与交换机（Exchange）和队列（Queue）之间的绑定关系一起使用。要设置死信队列，通常需要以下步骤：</p><ol><li>创建死信队列：定义一个用于存储死信消息的队列。</li><li>创建死信交换机：为死信队列定义一个交换机，通常是一个direct类型的交换机。</li><li>将队列与死信交换机绑定：将主要队列和死信交换机绑定，以便无法处理的消息能够被转发到死信队列。</li><li>在主要队列上设置死信属性：通过设置队列的x-dead-letter-exchange和x-dead-letter-routing-key属性，指定死信消息应该被发送到哪个交换机和路由键。</li></ol><p>当消息被标记为死信时，它将被发送到死信队列，并可以由应用程序进一步处理、审查或记录。这种机制有助于增加消息处理的可靠性和容错性，确保不丢失重要的消息，并提供了一种处理失败消息的方式。</p><p>以下是一个配置死信队列的方式：</p><div class="language-plain vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang">plain</span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span>import org.springframework.amqp.core.*;</span></span>
<span class="line"><span>import org.springframework.context.annotation.Bean;</span></span>
<span class="line"><span>import org.springframework.context.annotation.Configuration;</span></span>
<span class="line"><span></span></span>
<span class="line"><span>@Configuration</span></span>
<span class="line"><span>public class RabbitMQConfig {</span></span>
<span class="line"><span></span></span>
<span class="line"><span>    // 配置死信队列和交换机</span></span>
<span class="line"><span>    @Bean</span></span>
<span class="line"><span>    public DirectExchange deadLetterExchange() {</span></span>
<span class="line"><span>        return new DirectExchange(&quot;dead-letter-exchange&quot;);</span></span>
<span class="line"><span>    }</span></span>
<span class="line"><span></span></span>
<span class="line"><span>    // 死信队列</span></span>
<span class="line"><span>    @Bean</span></span>
<span class="line"><span>    public Queue deadLetterQueue() {</span></span>
<span class="line"><span>        return new Queue(&quot;dead-letter-queue&quot;);</span></span>
<span class="line"><span>    }</span></span>
<span class="line"><span></span></span>
<span class="line"><span>    // 绑定死信队列到死信交换机</span></span>
<span class="line"><span>    @Bean</span></span>
<span class="line"><span>    public Binding deadLetterBinding() {</span></span>
<span class="line"><span>        return BindingBuilder.bind(deadLetterQueue()).to(deadLetterExchange()).with(&quot;dead-letter-routing-key&quot;);</span></span>
<span class="line"><span>    }</span></span>
<span class="line"><span></span></span>
<span class="line"><span>    // 主队列的交换机</span></span>
<span class="line"><span>    @Bean</span></span>
<span class="line"><span>    public DirectExchange mainExchange() {</span></span>
<span class="line"><span>        return new DirectExchange(&quot;main-exchange&quot;);</span></span>
<span class="line"><span>    }</span></span>
<span class="line"><span></span></span>
<span class="line"><span> 		// 主队列</span></span>
<span class="line"><span>    @Bean</span></span>
<span class="line"><span>    public Queue mainQueue() {</span></span>
<span class="line"><span>      	Map&lt;String, Object&gt; args = new HashMap&lt;&gt;(2);</span></span>
<span class="line"><span>      	// 声明当前队列绑定的死信交换机 </span></span>
<span class="line"><span>				args.put(&quot;x-dead-letter-exchange&quot;, DEAD_LETTER_EXCHANGE);</span></span>
<span class="line"><span>      	// 这里声明当前队列的死信路由key </span></span>
<span class="line"><span>				args.put(&quot;x-dead-letter-routing-key&quot;, &quot;dead-letter-routing-key&quot;);</span></span>
<span class="line"><span></span></span>
<span class="line"><span>      	return QueueBuilder.durable(&quot;main-queue&quot;).withArguments(args).build();</span></span>
<span class="line"><span>    }</span></span>
<span class="line"><span></span></span>
<span class="line"><span></span></span>
<span class="line"><span>    // 绑定主队列到主交换机</span></span>
<span class="line"><span>    @Bean</span></span>
<span class="line"><span>    public Binding binding() {</span></span>
<span class="line"><span>        return BindingBuilder.bind(mainQueue()).to(mainExchange()).with(&quot;main-routing-key&quot;);</span></span>
<span class="line"><span>    }</span></span>
<span class="line"><span>}</span></span></code></pre></div><p>这样，消费者在消费的时候，分别监听主队列和死信队列就可以了：</p><div class="language-plain vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang">plain</span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span>@Component </span></span>
<span class="line"><span>public class DeadLetterMessageReceiver { </span></span>
<span class="line"><span>    @RabbitListener(queues = &quot;dead-letter-queue&quot;) </span></span>
<span class="line"><span>    public void receiveA(Message message, Channel channel) throws IOException { </span></span>
<span class="line"><span>      System.out.println(&quot;收到死信消息：&quot; + new String(message.getBody())); </span></span>
<span class="line"><span>      channel.basicAck(message.getMessageProperties().getDeliveryTag(), false); </span></span>
<span class="line"><span>    } </span></span>
<span class="line"><span>}</span></span>
<span class="line"><span></span></span>
<span class="line"><span></span></span>
<span class="line"><span>@Component </span></span>
<span class="line"><span>public class MainMessageReceiver { </span></span>
<span class="line"><span>    @RabbitListener(queues = &quot;main-queue&quot;) </span></span>
<span class="line"><span>    public void receiveA(Message message, Channel channel) throws IOException { </span></span>
<span class="line"><span>      System.out.println(&quot;收到普通消息A：&quot; + new String(message.getBody())); </span></span>
<span class="line"><span>      channel.basicAck(message.getMessageProperties().getDeliveryTag(), false); </span></span>
<span class="line"><span>    } </span></span>
<span class="line"><span>}</span></span></code></pre></div>`,18)])])}const h=n(i,[["render",t]]);export{g as __pageData,h as default};
