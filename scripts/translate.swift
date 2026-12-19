#!/usr/bin/env swift

import Foundation
import Translation

// 异步翻译函数
func translate(text: String) async {
    do {
        let session = TranslationSession()
        let request = TranslationSession.Request(
            sourceText: text,
            sourceLanguage: .init(identifier: "en-US"),
            targetLanguage: .init(identifier: "zh-CN")
        )
        let result = try await session.translate(request)
        print(result.targetText)
    } catch {
        print("Error: \(error.localizedDescription)", to: &stderr)
        exit(1)
    }
}

// 获取命令行参数
let arguments = CommandLine.arguments
guard arguments.count > 1 else {
    print("Usage: swift translate.swift <text>", to: &stderr)
    exit(1)
}

let text = arguments[1]

// 运行异步任务
Task {
    await translate(text: text)
    exit(0)
}

// 保持运行
RunLoop.main.run()
