import {useState} from 'react';
import {View, Text, TextInput, StyleSheet, TouchableOpacity, KeyboardAvoidingView, ScrollView, Alert, ActivityIndicator} from 'react-native';
import {useTheme, useIsFocused} from '@react-navigation/native';
import {supabase} from '../../lib/supabase';
import AddPicture from '../components/AddPicture';
import {uploadImage} from '../../lib/uploadImage';
import * as Notifications from 'expo-notifications';

function NewNoteScreen({ navigation }: any) {
  const [title, setTitle] = useState('');
  const [text, setText] = useState('');
  const [loading, setLoading] = useState(false);
  const {colors, dark} = useTheme();
  const [imageUri, setImageUri] = useState<string | null>(null);
  const [mimeType, setMimeType] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);

  const isFocused = useIsFocused();

  const requestNotificationPermission = async () => {
    const {status} = await Notifications.requestPermissionsAsync();
    return status === 'granted';
  };

  const handleSave = async () => {
    if (!title.trim() || !text.trim()) {
      Alert.alert('Error', 'Please fill in both title and text.');
      return;
    }

    setLoading(true);

    await requestNotificationPermission();

    const {data: {user}} = await supabase.auth.getUser();

    let imageUrl = null;
    if (imageUri && mimeType) {
      setUploading(true);
      imageUrl = await uploadImage(imageUri, mimeType);
      setUploading(false);
      if (!imageUrl) {
        Alert.alert('Error', 'Image upload failed. Please try again.');
        setLoading(false);
        return;
      }
    }

    const {error} = await supabase
      .from('notes')
      .insert({
        title: title.trim(),
        text: text.trim(),
        created_by: user?.id,
        updated_at: new Date().toISOString(),
        image_url: imageUrl, 
      });

    if (error) 
    {
      Alert.alert('Error', error.message);
    } 
    else 
    {
      await Notifications.scheduleNotificationAsync({
        content: {
          title: 'New note created',
          body: `New note: ${title.trim()}`,
        },
        trigger: null,
      });
      Alert.alert('Success', 'Note saved!', [
        {text: 'Ok', onPress: () => navigation.goBack()}
      ]);
    }
    setLoading(false);
  };

  return (
    <KeyboardAvoidingView style={styles.container} behavior="padding">
      <ScrollView style={{flex: 1}} contentContainerStyle={{padding: 20, paddingBottom: 100, gap: 20}}>
        <TextInput
          style={[styles.titleInput, {color: colors.text, borderColor: colors.border}]}
          placeholder="Title"
          placeholderTextColor={colors.text + '80'}
          value={title}
          onChangeText={setTitle}
        />
        <TextInput
          style={[styles.textInput, {color: colors.text, borderColor: colors.border}]}
          placeholder="Start writing your note here..."
          placeholderTextColor={colors.text + '80'}
          value={text}
          onChangeText={setText}
          multiline
          textAlignVertical="top"
        />
        {isFocused && <AddPicture
          value={imageUri}
          onChange={(uri, mime) => {
            setImageUri(uri);
            setMimeType(mime);
          }}
          disabled={loading || uploading}
        />}
        {uploading && (
          <View style={{flexDirection: 'row', alignItems: 'center', gap: 8}}>
            <ActivityIndicator color={dark ? '#ff7300' : '#008080'} />
            <Text style={{color: colors.text}}>Uploading image...</Text>
          </View>
        )}
        <TouchableOpacity
          style={[styles.saveButton, {backgroundColor: dark ? '#ff7300' : '#008080'}]}
          onPress={handleSave}
          disabled={loading || uploading}
        >
          <Text style={styles.saveButtonText}>{loading ? 'Saving...' : 'Save'}</Text>
        </TouchableOpacity>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  titleInput: {
    borderWidth: 1,
    borderRadius: 4,
    padding: 12,
    fontSize: 16,
  },
  textInput: {
    borderWidth: 1,
    borderRadius: 4,
    padding: 12,
    fontSize: 16,
    minHeight: 200,
  },
  saveButton: {
    paddingHorizontal: 20,
    paddingVertical: 14,
    borderRadius: 28,
    alignItems: 'center',
    alignSelf: 'flex-end',
  },
  saveButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
  },
});

export default NewNoteScreen;