#!/usr/bin/env swift

import Foundation
import Translation

// 从命令行参数获取要翻译的文本
let arguments = CommandLine.arguments
guard arguments.count > 1 else {
    print("Usage: swift translate_swift.swift <text>")
    exit(1)
}

let textToTranslate = arguments[1]

// 使用 Translation 框架
if #available(macOS 15.0, *) {
    Task {
        do {
            let translator = Translator(source: .init(origin: .system), 
                                       target: .init(origin: .system))
            let request = TranslationSession.Request(sourceText: textToTranslate,
                                                      sourceLanguage: .english,
                                                      targetLanguage: .chinese)
            let response = try await translator.translate(request)
            print(response.targetText)
        } catch {
            print("Translation error: \(error.localizedDescription)")
            exit(1)
        }
    }
} else {
    print("macOS 15+ required for Translation framework")
    exit(1)
}

// Keep the runloop alive
RunLoop.main.run()
