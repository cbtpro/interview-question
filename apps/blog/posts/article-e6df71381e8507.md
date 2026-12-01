---
title: "为什么虚拟线程尽量避免使用ThreadLocal"
tags:
  - "Java并发"
---

# 为什么虚拟线程尽量避免使用ThreadLocal

# 典型回答
虚拟线程支持 `ThreadLocal` 和 `InheritableThreadLocal`。由于一个应用可能同时创建大量虚拟线程，每个线程保存的值会放大整体的内存成本。尤其不宜把数据库连接等昂贵资源缓存为虚拟线程的局部变量，因为每个任务通常使用自己的虚拟线程。参见 [JDK 25 虚拟线程指南](https://docs.oracle.com/en/java/javase/25/core/virtual-threads.html)。



![1710568672755-885bc7ca-fb04-48b8-ae8d-9be7a50ad4bd.png](/media/Java%E5%B9%B6%E5%8F%91/2219df997ea63f.png)



请求身份、租户信息等只需沿调用链传递的数据，可以考虑使用 `ScopedValue`。



[Scoped Values](https://openjdk.org/jeps/429) 在 JDK 20 孵化，在 JDK 21 进入预览，并通过 [JEP 506](https://openjdk.org/jeps/506) 在 JDK 25 正式发布。`ScopedValue` 的绑定属于当前线程，并且只在指定代码的动态作用域内有效。普通新线程不会自动继承绑定，结构化并发创建的子任务可以继承。



建立绑定后，调用链可以读取它。嵌套作用域可以暂时建立新的绑定，退出时会恢复外层绑定。绑定不能直接修改，但它指向的对象仍可能可变。下例演示如何沿请求处理的调用链传递身份：



```java
class Server {
    final static ScopedValue<Principal> PRINCIPAL =  ScopedValue.newInstance(); 

    void serve(Request request, Response response) {
        var level     = (request.isAdmin() ? ADMIN : GUEST);
        var principal = new Principal(level);
        ScopedValue.where(PRINCIPAL, principal)                           
                   .run(() -> Application.handle(request, response));
    }
}

class DBAccess {
    DBConnection open() {
        var principal = Server.PRINCIPAL.get();                            
        if (!principal.canOpen()) throw new  InvalidPrincipalException();
        return newConnection(...);
    }
}
```



参见 [Java 25 ScopedValue API](https://docs.oracle.com/en/java/javase/25/docs/api/java.base/java/lang/ScopedValue.html)。
