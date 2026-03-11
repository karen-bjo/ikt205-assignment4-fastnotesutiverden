import {View, Text, Image, TouchableOpacity, StyleSheet, Alert} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import {useTheme} from '@react-navigation/native';
import {MaterialIcons} from '@expo/vector-icons'

const MAX_FILE_SIZE = 15 * 1024 * 1024; //15MB
const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp'];

interface AddPictureProps {
  value: string | null
  onChange: (uri: string | null, mimeType: string | null) => void
  disabled?: boolean
}

function AddPicture({value, onChange, disabled = false}: AddPictureProps) {
  const {dark} = useTheme();

  const validateImage = (asset: ImagePicker.ImagePickerAsset): string | null => {
    if (asset.fileSize && asset.fileSize > MAX_FILE_SIZE) {
      return 'Image is too large. Max 15MB.';
    }
    if (asset.mimeType && !ALLOWED_TYPES.includes(asset.mimeType)) {
      return 'Image must be JPG, PNG or WebP.';
    }
    return null;
  };

  const takePhoto = async () => {
    const {status } = await ImagePicker.requestCameraPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permission required', 'Please allow camera access to take photos.');
      return;
    }
    const result = await ImagePicker.launchCameraAsync({ allowsEditing: true, quality: 0.8 });
    if (!result.canceled && result.assets[0]) {
      const asset = result.assets[0];
      const error = validateImage(asset);
      if (error) { Alert.alert('Invalid image', error); return; }
      onChange(asset.uri, asset.mimeType ?? 'image/jpeg');
    }
  };

  const pickFromGallery = async () => {
    const {status} = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permission required', 'Please allow access to your photo gallery.');
      return;
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      quality: 0.8,
    });
    if (!result.canceled && result.assets[0]) {
      const asset = result.assets[0];
      const error = validateImage(asset);
      if (error) { Alert.alert('Invalid image', error); return; }
      onChange(asset.uri, asset.mimeType ?? 'image/jpeg');
    }
  };

  return (
    <View>
      {value && (
        <Image source={{uri: value}} style={styles.preview} resizeMode="cover" />
      )}
      <View style={styles.buttonRow}>
        <TouchableOpacity
          style={[styles.button, {borderColor: dark ? '#ff7300' : '#008080'}]}
          onPress={takePhoto}
          disabled={disabled}
        >
          <MaterialIcons name="photo-camera" size={20} color={dark ? '#ff7300' : '#008080'} />
          <Text style={{color: dark ? '#ff7300' : '#008080', marginLeft: 6}}>Camera</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.button, {borderColor: dark ? '#ff7300' : '#008080'}]}
          onPress={pickFromGallery}
          disabled={disabled}
        >
          <MaterialIcons name="photo-library" size={20} color={dark ? '#ff7300' : '#008080'} />
          <Text style={{color: dark ? '#ff7300' : '#008080', marginLeft: 6}}>Gallery</Text>
        </TouchableOpacity>
        {value && (
          <TouchableOpacity
            style={[styles.button, {borderColor: '#cc3333'}]}
            onPress={() => onChange(null, null)}
            disabled={disabled}
          >
            <MaterialIcons name="delete" size={20} color="#cc3333" />
            <Text style={{color: '#cc3333', marginLeft: 6}}>Remove</Text>
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  preview: { 
    width: '100%', 
    height: 220, 
    borderRadius: 8, 
    marginBottom: 10 
  },
  buttonRow: { 
    flexDirection: 'row', 
    gap: 8 
  },
  button: {
    flex: 1, 
    borderWidth: 1, 
    borderRadius: 28,
    paddingVertical: 12, 
    alignItems: 'center',
    flexDirection: 'row', 
    justifyContent: 'center',
  },
});

export default AddPicture;