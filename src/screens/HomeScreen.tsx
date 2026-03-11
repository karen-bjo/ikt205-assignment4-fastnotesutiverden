import {useState, useCallback} from 'react';
import {View, Text, TouchableOpacity, StyleSheet, FlatList, Alert, Image, ActivityIndicator} from 'react-native';
import {useTheme, useFocusEffect} from '@react-navigation/native';
import {supabase} from '../../lib/supabase';
import {MaterialIcons} from '@expo/vector-icons';

type Note = {
  id: number;
  title: string;
  text: string;
  created_by: string;
  updated_at: string;
  image_url: string | null;
};

const PAGE_SIZE = 5;

function HomeScreen({ navigation }: any) {
  const [notes, setNotes] = useState<Note[]>([]);
  const {colors, dark} = useTheme();
  const [loadingMore, setLoadingMore] = useState(false);
  const [areMore, setAreMore] = useState(true);
  const [loading, setLoading] = useState(true);

  useFocusEffect(
    useCallback(() => {
      setAreMore(true);
      fetchNotes(false);
    }, [])
  );

  const fetchNotes = async (loadMore = false) => {

    const start = loadMore ? notes.length : 0;
    const end = start + PAGE_SIZE - 1;  

    if (loadMore) setLoadingMore(true);
    if (!loadMore) setLoading(true);

    const { data, error } = await supabase
      .from('notes')
      .select('*')
      .order('updated_at', { ascending: false })
      .range(start, end);

    if (error) {
      Alert.alert('Error', error.message);
    } 
    else {
      if (loadMore) {
        setNotes(prev => [...prev, ...(data || [])]);
      }
      else {
        setNotes(data || []);
      }
      setAreMore((data || []).length === PAGE_SIZE);
    }

    setLoadingMore(false);
    if (!loadMore) setLoading(false);

  };

  const handleLogout = async () => {
    const {error} = await supabase.auth.signOut();
    if (error) {
      Alert.alert('Error', error.message);
    }
  };

  return (
    <View style={{ flex: 1 }}>
      {loading ? (
        <View style={styles.noNotesContainer}>
          <ActivityIndicator size="large" color={dark ? '#ff7300' : '#008080'} testID="loading-indicator" />
        </View>
      ) : notes.length === 0 ? (
        <View style={styles.noNotesContainer}>
          <Text style={{color: colors.text}}>No notes yet. Click + to create a new note.</Text>
        </View>
      ) : (
        <FlatList
          data={notes}
          contentContainerStyle={{paddingBottom: 100}}
          keyExtractor={(item) => item.id.toString()}
          renderItem={({item}) => (
            <TouchableOpacity
              style={styles.listItem}
              onPress={() => navigation.navigate('Detail', {note: item})}
            >
              <View style={{ flex: 1 }}>
                {item.image_url && (
                  <Image source={{uri: item.image_url}} style={styles.noteImage} resizeMode="cover" />
                )}
                <Text style={[styles.listTitle, {color: colors.text}]}>{item.title}</Text>
                <Text style={[styles.listDate, {color: colors.text + '80'}]}>
                  {new Date(item.updated_at).toLocaleDateString()}
                </Text>
              </View>
              <MaterialIcons name='arrow-forward' size={24} color={colors.text}/>
            </TouchableOpacity>
          )}
          ListFooterComponent={
            areMore ? (
              <TouchableOpacity
                style={[styles.loadMoreButton, {borderColor: dark ? '#ff7300' : '#008080'}]}
                onPress={() => fetchNotes(true)}
                disabled={loadingMore}
              >
                <Text style={{color: dark ? '#ff7300' : '#008080'}}>
                  {loadingMore ? 'Loading...' : 'Load more'}
                </Text>
              </TouchableOpacity>
            ) : null
          }
        />
      )}

      <TouchableOpacity
        style={[styles.logoutButton, {borderColor: dark ? '#ff7300' : '#008080', backgroundColor: dark ? '#ff7300' : '#008080'}]}
        onPress={handleLogout}
      >
        <Text style={{color: 'white', fontWeight: 'bold'}}>Logout</Text>
      </TouchableOpacity>
      <TouchableOpacity
        style={[styles.addNoteButton, {backgroundColor: dark ? '#ff7300' : '#008080'}]}
        onPress={() => navigation.navigate('NewNote')}
      >
        <Text style={{color: 'white', fontSize: 28}}>+</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  noNotesContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  listItem: {
    padding: 16,
    borderBottomWidth: 1,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  listTitle: {
    fontSize: 16,
    fontWeight: '600',
  },
  listDate: {
    fontSize: 12,
    marginTop: 4,
  },
  logoutButton: {
    position: 'absolute',
    left: 20,
    bottom: 30,
    borderWidth: 1,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 20,
  },
  addNoteButton: {
    position: 'absolute',
    right: 20,
    bottom: 30,
    width: 56,
    height: 56,
    borderRadius: 28,
    justifyContent: 'center',
    alignItems: 'center',
  },
  noteImage: {
  width: '100%',
  height: 160,
  borderRadius: 8,
  marginBottom: 8,
  },
  loadMoreButton: {
    padding: 16,
    borderWidth: 1,
    borderRadius: 28,
    margin: 16,
    alignItems: 'center',
  },
});

export default HomeScreen;