import React, { useRef, useCallback, useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { WebView } from 'react-native-webview';
import type { WebViewMessageEvent } from 'react-native-webview';
import { getWebViewHTML, getDocxParserScript } from '@/services/converter';
import { readFileAsBase64 } from '@/services/fileService';

interface DocxWebViewProps {
  /** File path to the .docx document */
  filePath: string;
  /** Called when parsing is successful */
  onSuccess: (html: string, css: string) => void;
  /** Called when parsing fails */
  onError: (error: string) => void;
  /** Called when the WebView is ready to parse */
  onReady?: () => void;
  /** Whether to show the rendered content (for preview) or hide it */
  visible?: boolean;
}

interface ParseResult {
  type: 'success' | 'error';
  html?: string;
  css?: string;
  error?: string;
}

/**
 * A WebView component that loads docx-preview library and parses .docx files
 * into HTML. Can be used visibly (for preview) or hidden (for conversion).
 */
export function DocxWebView({
  filePath,
  onSuccess,
  onError,
  onReady,
  visible = false,
}: DocxWebViewProps) {
  const webViewRef = useRef<WebView>(null);
  const [isWebViewReady, setIsWebViewReady] = useState(false);

  const handleMessage = useCallback(
    (event: WebViewMessageEvent) => {
      try {
        const data: ParseResult = JSON.parse(event.nativeEvent.data);
        if (data.type === 'success' && data.html) {
          onSuccess(data.html, data.css || '');
        } else if (data.type === 'error') {
          onError(data.error || 'Unknown parsing error');
        }
      } catch (e) {
        onError('Failed to parse WebView message');
      }
    },
    [onSuccess, onError]
  );

  const startParsing = useCallback(async () => {
    try {
      const base64Data = await readFileAsBase64(filePath);
      // First inject the docx-preview library if not loaded yet,
      // then inject the parsing script
      const loadLibScript = `
        if (typeof docx === 'undefined') {
          var script = document.createElement('script');
          script.src = 'https://unpkg.com/docx-preview@0.3.3/dist/docx-preview.min.js';
          script.onload = function() { 
            window.ReactNativeWebView.postMessage(JSON.stringify({type: 'libReady'}));
          };
          script.onerror = function() {
            window.ReactNativeWebView.postMessage(JSON.stringify({type: 'error', error: 'Failed to load docx-preview library. Check internet connection.'}));
          };
          document.head.appendChild(script);
        } else {
          window.ReactNativeWebView.postMessage(JSON.stringify({type: 'libReady'}));
        }
        true;
      `;
      // Inject library loader, then start parsing when ready
      webViewRef.current?.injectJavaScript(loadLibScript);
      // Wait a moment for lib to load, then parse
      setTimeout(() => {
        const script = getDocxParserScript(base64Data);
        webViewRef.current?.injectJavaScript(script);
      }, 1500);
    } catch (error: any) {
      onError(error.message || 'Failed to read file');
    }
  }, [filePath, onError]);

  const handleLoad = useCallback(() => {
    setIsWebViewReady(true);
    onReady?.();
    // Auto-start parsing once WebView is loaded
    startParsing();
  }, [startParsing, onReady]);

  return (
    <View style={[styles.container, !visible && styles.hidden]}>
      <WebView
        ref={webViewRef}
        source={{ html: getWebViewHTML() }}
        onMessage={handleMessage}
        onLoad={handleLoad}
        javaScriptEnabled={true}
        domStorageEnabled={true}
        originWhitelist={['*']}
        style={visible ? styles.webView : styles.hiddenWebView}
        accessibilityLabel="Document parser"
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  hidden: {
    position: 'absolute',
    width: 1,
    height: 1,
    opacity: 0,
    overflow: 'hidden',
  },
  webView: {
    flex: 1,
    backgroundColor: 'white',
  },
  hiddenWebView: {
    width: 1,
    height: 1,
  },
});
