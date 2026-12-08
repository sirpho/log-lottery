幸运大抽奖（log-lottery）Docker 部署包
==========================================
构建时间：__BUILD_TIME__

一、包内容
  dist/          前端构建产物（已包含全部图片、音视频、导入模板，运行期不需要外网）
  Dockerfile     仅依赖 nginx:1.26，不装 Node，构建只需几秒
  nginx.conf     站点配置（history 路由回退、gzip、静态资源 30 天缓存）

二、构建镜像（需先有 nginx:1.26 基础镜像）
  docker build -t log-lottery:2.0 .

  内网机器如果没有该基础镜像，先在一台能上网的机器上导出再拷贝进来：
    # 能上网的机器
    docker pull nginx:1.26
    docker save nginx:1.26 -o nginx-1.26.tar
    # 内网机器
    docker load -i nginx-1.26.tar

三、启动
  docker run -d --name log-lottery -p 8080:80 --restart=always log-lottery:2.0

  访问：http://<服务器IP>:8080/log-lottery/
  根路径访问会自动 301 跳转到 /log-lottery/。

四、镜像搬运（可选）
  docker save log-lottery:2.0 -o log-lottery-2.0.tar
  docker load -i log-lottery-2.0.tar

五、数据说明（重要）
  抽奖数据（人员名单、奖品配置、中奖记录）保存在浏览器本地
  （localStorage + IndexedDB），不在容器里。
  - 换机器 / 换浏览器不会带着数据走，建议配置好后用「导出数据」备份。
  - 清除浏览器缓存、使用无痕窗口会导致数据丢失。
  - 容器重建不会影响数据，但换域名或换浏览器会。

六、升级
  重新执行打包脚本生成新的 log-lottery-docker.zip，覆盖服务器上的 dist/，
  再执行第二节的 docker build 与第三节的 docker run（启动前先 docker rm -f 旧容器）。
