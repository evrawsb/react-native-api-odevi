import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, FlatList, Pressable, SafeAreaView, StyleSheet, Text, TextInput, View } from 'react-native';

export default function HomeScreen() {
  // --- STATE'LERİMİZ (Durum Yönetimleri) ---
  const [posts, setPosts] = useState<any[]>([]); // Gelen gönderileri tutar
  const [loading, setLoading] = useState(true);   // Yükleniyor durumunu tutar
  const [error, setError] = useState<string | null>(null); // Hataları tutar

  // --- FORM STATE'LERİMİZ (Part B girdileri) ---
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [userId, setUserId] = useState('');

  // --- SUNUCU YANITI STATE'İ ---
  const [serverResponse, setServerResponse] = useState<any | null>(null);

  // --- PART A: API'DEN VERİ ÇEKME FONKSİYONU ---
  const fetchPosts = async () => {
    try {
      // Hocanın ödev dökümanında istediği orijinal endpoint adresi
      const response = await fetch('https://api.jsonplaceholder.dev/posts');

      // Hocanın istediği response.ok kontrolü (Technical Requirements)
      if (!response.ok) {
        throw new Error('Sunucuyla bağlantı kurulurken bir hata oluştu!');
      }

      const data = await response.json();
      setPosts(data);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  // Uygulama ilk açıldığında otomatik çalışır (Functional Requirements 1)
  useEffect(() => {
    fetchPosts();
  }, []);

  // --- PART B: SUNUCUYA VERİ GÖNDERME FONKSİYONU ---
  const createPost = async () => {
    // Form alanları boş mu kontrolü (Implementation hints)
    if (!title || !body || !userId) {
      Alert.alert('Hata', 'Lütfen tüm alanları doldurun!');
      return;
    }

    try {
      // Hocanın ödev dökümanında istediği orijinal POST adresi
      const response = await fetch('https://api.jsonplaceholder.dev/posts', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json', // Verinin JSON formatında gitmesi (Part B - 4)
        },
        body: JSON.stringify({
          title: title,
          body: body,
          userId: parseInt(userId)
        }),
      });

      if (!response.ok) {
        throw new Error('Veri gönderilirken bir sunucu hatası oluştu!');
      }

      const responseData = await response.json();

      // Başarılı işlem sonrası hocanın istedikleri (Part B - 5):
      setServerResponse(responseData); // 1. Sunucu yanıtını kaydet
      Alert.alert('Başarılı', 'Gönderi başarıyla sunucuya iletildi!'); // 2. Başarı mesajı

      // 3. Form alanlarını temizle
      setTitle('');
      setBody('');
      setUserId('');

    } catch (err: any) {
      Alert.alert('Hata', err.message);
    }
  };

  // --- ARAYÜZ (EKRAN) TASARIMI ---

  // Yüklenme Durumu ekranı (Functional Requirements 6)
  if (loading) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color="#007AFF" />
        <Text style={styles.infoText}>Veriler yükleniyor...</Text>
      </View>
    );
  }

  // Hata Durumu ekranı (Functional Requirements 7)
  if (error) {
    return (
      <View style={styles.centerContainer}>
        <Text style={styles.errorText}>Hata: {error}</Text>
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.container}>

      {/* PART B: FORM BÖLÜMÜ (Üst Kısım) */}
      <View style={styles.formContainer}>
        <Text style={styles.sectionTitle}>Yeni Gönderi Ekle (Part B)</Text>

        <TextInput
          style={styles.input}
          placeholder="Başlık (title)"
          value={title}
          onChangeText={setTitle}
          placeholderTextColor="#888"
        />
        <TextInput
          style={styles.input}
          placeholder="İçerik (body)"
          value={body}
          onChangeText={setBody}
          placeholderTextColor="#888"
        />
        <TextInput
          style={styles.input}
          placeholder="Kullanıcı ID (userId)"
          keyboardType="numeric"
          value={userId}
          onChangeText={setUserId}
          placeholderTextColor="#888"
        />

        <Pressable style={styles.button} onPress={createPost}>
          <Text style={styles.buttonText}>Gönder (Submit)</Text>
        </Pressable>

        {/* Sunucudan gelen yanıt varsa formun altında gösteriyoruz */}
        {serverResponse && (
          <View style={styles.responseBox}>
            <Text style={styles.responseTextTitle}>Sunucu Yanıtı (Response):</Text>
            <Text style={styles.responseText}>{JSON.stringify(serverResponse, null, 2)}</Text>
          </View>
        )}
      </View>

      <View style={styles.divider} />

      {/* PART A: LİSTELEME BÖLÜMÜ (Alt Kısım) */}
      <Text style={styles.sectionTitle}>Gelen Gönderiler (Part A)</Text>
      <FlatList
        data={posts}
        keyExtractor={(item) => item.id.toString()}
        renderItem={({ item }) => (
          <View style={styles.postCard}>
            <Text style={styles.postId}>ID: {item.id}</Text>
            <Text style={styles.postTitle}>Başlık: {item.title}</Text>
            <Text style={styles.postBody}>{item.body}</Text>
          </View>
        )}
      />
    </SafeAreaView>
  );
}

// --- GÖRSEL TASARIMLAR (Interface Requirements) ---
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8f9fa',
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#111' // Hata ekranı simsiyah ve net görünsün diye
  },
  formContainer: {
    padding: 16,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginVertical: 10,
    paddingHorizontal: 16,
    color: '#333',
  },
  input: {
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 6,
    padding: 10,
    marginVertical: 6,
    backgroundColor: '#fff',
    color: '#333'
  },
  button: {
    backgroundColor: '#007AFF',
    padding: 12,
    borderRadius: 6,
    alignItems: 'center',
    marginTop: 8,
  },
  buttonText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 16,
  },
  responseBox: {
    marginTop: 12,
    padding: 10,
    backgroundColor: '#e9ecef',
    borderRadius: 6,
  },
  responseTextTitle: {
    fontWeight: 'bold',
    fontSize: 12,
    color: '#495057',
  },
  responseText: {
    fontSize: 12,
    color: '#212529',
    marginTop: 4
  },
  divider: {
    height: 10,
    backgroundColor: '#e9ecef',
  },
  postCard: {
    backgroundColor: '#fff',
    padding: 15,
    marginVertical: 6,
    marginHorizontal: 16,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#eee',
  },
  postId: {
    fontSize: 11,
    color: '#6c757d',
    fontWeight: 'bold',
  },
  postTitle: {
    fontSize: 15,
    fontWeight: 'bold',
    color: '#212529',
    marginVertical: 4,
  },
  postBody: {
    fontSize: 13,
    color: '#495057',
  },
  infoText: {
    marginTop: 10,
    fontSize: 15,
    color: '#fff',
  },
  errorText: {
    fontSize: 16,
    color: '#ff4d4d',
    fontWeight: 'bold',
    padding: 20,
    textAlign: 'center',
  },
});