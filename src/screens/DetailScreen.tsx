import {useState} from 'react';
import {View, Text, TextInput, StyleSheet, TouchableOpacity, ScrollView, Alert, Image} from 'react-native';
import {useTheme} from '@react-navigation/native';
import {supabase} from '../../lib/supabase';

function DetailScreen({ route, navigation }: any) {
  const {note} = route.params;
  const [title, setTitle] = useState(note.title);
  const [text, setText] = useState(note.text);
  const [isEditing, setIsEditing] = useState(false);
  const [loading, setLoading] = useState(false);
  const {colors, dark } = useTheme();

  const handleUpdate = async () => {
    if (!title.trim() || !text.trim()) {
      Alert.alert('Error', 'Please fill in both title and text.');
      return;
    }

    setLoading(true);

    const {error} = await supabase
      .from('notes')
      .update({
        title: title.trim(),
        text: text.trim(),
        updated_at: new Date().toISOString(),
      })
      .eq('id', note.id);

    if (error) {
      Alert.alert('Error', error.message);
    } else {
      Alert.alert('Success', 'Note updated!');
      setIsEditing(false);
    }
    setLoading(false);
  };

  const handleDelete = () => {
    Alert.alert(
      'Delete Note',
      'Are you sure you want to delete this note?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            const {error} = await supabase
              .from('notes')
              .delete()
              .eq('id', note.id);

            if (error) {
              Alert.alert('Error', error.message);
            } else {
              Alert.alert('Success', 'Note deleted!', [
                { text: 'OK', onPress: () => navigation.goBack() }
              ]);
            }
          },
        },
      ]
    );
  };

  return (
    <ScrollView style={{flex: 1}} contentContainerStyle={{padding: 20, paddingBottom: 100, gap: 20}}>
      {isEditing ? (
        <>
          <TextInput
            style={[styles.titleInput, {color: colors.text, borderColor: colors.border}]}
            value={title}
            onChangeText={setTitle}
            placeholder="Title"
            placeholderTextColor={colors.text + '80'}
          />
          <TextInput
            style={[styles.textInput, {color: colors.text, borderColor: colors.border}]}
            value={text}
            onChangeText={setText}
            placeholder="Note text"
            placeholderTextColor={colors.text + '80'}
            multiline
            textAlignVertical="top"
          />
          <View style={styles.buttonRow}>
            <TouchableOpacity
              style={[styles.button, {borderColor: dark ? '#ff7300' : '#008080'}]}
              onPress={() => {
                setTitle(note.title);
                setText(note.text);
                setIsEditing(false);
              }}
            >
              <Text style={{color: dark ? '#ff7300' : '#008080', fontWeight: 'bold'}}>Cancel</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.button, {backgroundColor: dark ? '#ff7300' : '#008080'}]}
              onPress={handleUpdate}
              disabled={loading}
            >
              <Text style={styles.saveText}>{loading ? 'Saving...' : 'Save'}</Text>
            </TouchableOpacity>
          </View>
        </>
      ) : (
        <>
          {note.image_url && (
            <Image source={{uri: note.image_url}} style={styles.noteImage} resizeMode="cover" />
          )}
          <Text style={[styles.title, {color: colors.text}]}>{title}</Text>
          <Text style={[styles.date, {color: colors.text + '80'}]}>
            Last updated: {new Date(note.updated_at).toLocaleString()}
          </Text>
          <Text style={[styles.text, {color: colors.text}]}>{text}</Text>
          <View style={styles.buttonRow}>
            <TouchableOpacity
              style={[styles.button, {backgroundColor: dark ? '#ff7300' : '#008080'}]}
              onPress={() => setIsEditing(true)}
            >
              <Text style={styles.saveText}>Edit</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.button, {backgroundColor: '#cc3333'}]}
              onPress={handleDelete}
            >
              <Text style={styles.saveText}>Delete</Text>
            </TouchableOpacity>
          </View>
        </>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 16,
  },
  date: {
    fontSize: 12,
  },
  text: {
    fontSize: 16,
    lineHeight: 24,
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
  buttonRow: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 12,
  },
  button: {
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 28,
    borderWidth: 1,
    borderColor: 'transparent',
  },
  saveText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
  },
  noteImage: {
  width: '100%',
  height: 220,
  borderRadius: 8,
  marginBottom: 10,
  },
});

export default DetailScreen;