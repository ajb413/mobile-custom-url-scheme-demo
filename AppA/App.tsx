import React, {useState, useEffect} from 'react';
import {View, Text, TouchableOpacity, StyleSheet, Linking} from 'react-native';
import InAppBrowser from 'react-native-inappbrowser-reborn';
import {SERVER_URL} from '@env';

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
  const [returnData, setReturnData] = useState<string | null>(null);

  useEffect(() => {
    const sub = Linking.addEventListener('url', ({url}) => handleDeepLink(url));
    Linking.getInitialURL().then(url => {
      if (url) handleDeepLink(url);
    });
    return () => sub.remove();
  }, []);

  function handleDeepLink(url: string) {
    const result = getQueryParam(url, 'result');
    setReturnData(result ?? 'returned (no data)');
  }

  async function openBrowser() {
    setReturnData(null);

    const cexAppRedirect = encodeURIComponent('appb://open?message=hello-from-app-a');
    const returnToApp = encodeURIComponent('appa://return');
    const url = `${SERVER_URL}?cexAppRedirect=${cexAppRedirect}&returnToApp=${returnToApp}`;

    if (await InAppBrowser.isAvailable()) {
      await InAppBrowser.open(url, {
        dismissButtonStyle: 'cancel',
        preferredBarTintColor: '#ffffff',
        preferredControlTintColor: '#007AFF',
      });
    }
  }

  return (
    <View style={styles.centered}>
      <Text style={styles.title}>App A</Text>
      {returnData && (
        <Text style={styles.result}>Returned from App B: {returnData}</Text>
      )}
      <TouchableOpacity style={styles.button} onPress={openBrowser}>
        <Text style={styles.buttonText}>Load Server Page</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  centered: {flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#fff'},
  title: {fontSize: 32, fontWeight: 'bold', marginBottom: 20},
  result: {fontSize: 16, color: 'green', marginBottom: 20, textAlign: 'center', paddingHorizontal: 20},
  button: {backgroundColor: '#007AFF', paddingHorizontal: 30, paddingVertical: 15, borderRadius: 10},
  buttonText: {color: '#fff', fontSize: 18, fontWeight: '600'},
});
