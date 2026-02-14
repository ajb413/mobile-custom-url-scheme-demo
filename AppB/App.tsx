import React, {useState, useEffect} from 'react';
import {View, Text, TouchableOpacity, StyleSheet, Linking} from 'react-native';

function getQueryParam(url: string, key: string): string | null {
  const qs = url.split('?')[1];
  if (!qs) return null;
  for (const pair of qs.split('&')) {
    const [k, v] = pair.split('=');
    if (decodeURIComponent(k) === key) return decodeURIComponent(v ?? '');
  }
  return null;
}

export default function App() {
  const [incomingMessage, setIncomingMessage] = useState<string | null>(null);
  const [returnToApp, setReturnToApp] = useState<string | null>(null);

  useEffect(() => {
    const sub = Linking.addEventListener('url', ({url}) => handleDeepLink(url));
    Linking.getInitialURL().then(url => {
      if (url) handleDeepLink(url);
    });
    return () => sub.remove();
  }, []);

  function handleDeepLink(url: string) {
    const message = getQueryParam(url, 'message');
    setIncomingMessage(message ?? 'opened (no data)');

    const returnUrl = getQueryParam(url, 'returnToApp');
    if (returnUrl) setReturnToApp(returnUrl);
  }

  function goBackToAppA() {
    const result = encodeURIComponent(incomingMessage ?? 'no-message');
    const baseUrl = returnToApp;
    const separator = baseUrl.indexOf('?') !== -1 ? '&' : '?';
    Linking.openURL(`${baseUrl}${separator}result=${result}`);
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>App B</Text>

      {incomingMessage && (
        <Text style={styles.info}>From App A: {incomingMessage}</Text>
      )}

      <TouchableOpacity style={styles.button} onPress={goBackToAppA}>
        <Text style={styles.buttonText}>Go Back to App A</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#fff'},
  title: {fontSize: 32, fontWeight: 'bold', marginBottom: 20},
  info: {fontSize: 16, color: '#333', marginBottom: 20, textAlign: 'center', paddingHorizontal: 20},
  button: {backgroundColor: '#FF3B30', paddingHorizontal: 30, paddingVertical: 15, borderRadius: 10},
  buttonText: {color: '#fff', fontSize: 18, fontWeight: '600'},
});
