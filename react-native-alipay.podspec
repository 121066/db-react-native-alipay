require 'json'

package = JSON.parse(File.read(File.join(__dir__, 'package.json')))

Pod::Spec.new do |s|
  s.name         = "react-native-alipay"
  s.version      = package['version']
  s.summary      = package['description']
  s.homepage     = package.dig('repository', 'url').to_s.empty? ? "https://github.com/db-rn/react-native-alipay" : package['repository']['url']
  s.license      = package['license']
  s.authors      = package['author'].to_s.empty? ? "db-rn" : package['author']
  s.platforms    = { ios: '13.4' }
  s.source       = { git: "https://github.com/db-rn/react-native-alipay.git", tag: s.version.to_s }

  # 源文件路径 — 库的 iOS 原生模块文件
  s.source_files = "ios/*.{h,m,mm,swift}"

  # ============================================================
  # 支付宝 SDK 依赖（条件引入）
  # - 真机构建（默认）：自动引入 AlipaySDK-iOS
  # - 模拟器开发：通过 SIMULATOR=1 pod install 跳过 SDK
  #
  # 原生代码通过 __has_include(<AlipaySDK/AlipaySDK.h>) 在编译时
  # 自动检测 SDK 是否可用，无需额外的宏注入，开发者零配置即可使用。
  # ============================================================
  unless ENV['SIMULATOR'] == '1'
    s.dependency 'AlipaySDK-iOS'
  end

  # 如果新架构启用，安装 codegen 相关依赖
  install_modules_dependencies(s)
end
