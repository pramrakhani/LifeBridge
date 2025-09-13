// Media handling utilities for LifeBridge app

import { Alert } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import * as DocumentPicker from 'expo-document-picker';

export const MediaTypes = {
  IMAGE: 'image',
  AUDIO: 'audio',
  VIDEO: 'video',
  DOCUMENT: 'document',
};

export const MediaPermissions = {
  CAMERA: 'camera',
  MEDIA_LIBRARY: 'mediaLibrary',
  AUDIO: 'audio',
};

export class MediaHandler {
  static async requestPermissions(permission) {
    try {
      let result;
      
      switch (permission) {
        case MediaPermissions.CAMERA:
          result = await ImagePicker.requestCameraPermissionsAsync();
          break;
        case MediaPermissions.MEDIA_LIBRARY:
          result = await ImagePicker.requestMediaLibraryPermissionsAsync();
          break;
        case MediaPermissions.AUDIO:
          // Audio permissions are handled by expo-av
          result = { status: 'granted' };
          break;
        default:
          throw new Error('Unknown permission type');
      }
      
      if (result.status !== 'granted') {
        Alert.alert(
          'Permission Required',
          'Please grant permission to access media files.',
          [{ text: 'OK' }]
        );
        return false;
      }
      
      return true;
    } catch (error) {
      console.error('Error requesting permissions:', error);
      return false;
    }
  }

  static async pickImage(options = {}) {
    try {
      const hasPermission = await this.requestPermissions(MediaPermissions.MEDIA_LIBRARY);
      if (!hasPermission) return null;

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [4, 3],
        quality: 0.8,
        ...options,
      });

      if (!result.canceled) {
        return {
          uri: result.assets[0].uri,
          type: MediaTypes.IMAGE,
          name: `image_${Date.now()}.jpg`,
          size: result.assets[0].fileSize || 0,
        };
      }

      return null;
    } catch (error) {
      console.error('Error picking image:', error);
      Alert.alert('Error', 'Failed to pick image. Please try again.');
      return null;
    }
  }

  static async takePhoto(options = {}) {
    try {
      const hasPermission = await this.requestPermissions(MediaPermissions.CAMERA);
      if (!hasPermission) return null;

      const result = await ImagePicker.launchCameraAsync({
        allowsEditing: true,
        aspect: [4, 3],
        quality: 0.8,
        ...options,
      });

      if (!result.canceled) {
        return {
          uri: result.assets[0].uri,
          type: MediaTypes.IMAGE,
          name: `photo_${Date.now()}.jpg`,
          size: result.assets[0].fileSize || 0,
        };
      }

      return null;
    } catch (error) {
      console.error('Error taking photo:', error);
      Alert.alert('Error', 'Failed to take photo. Please try again.');
      return null;
    }
  }

  static async pickAudio() {
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: 'audio/*',
        copyToCacheDirectory: true,
      });

      if (!result.canceled) {
        return {
          uri: result.assets[0].uri,
          type: MediaTypes.AUDIO,
          name: result.assets[0].name,
          size: result.assets[0].size || 0,
        };
      }

      return null;
    } catch (error) {
      console.error('Error picking audio:', error);
      Alert.alert('Error', 'Failed to pick audio file. Please try again.');
      return null;
    }
  }

  static async pickVideo() {
    try {
      const hasPermission = await this.requestPermissions(MediaPermissions.MEDIA_LIBRARY);
      if (!hasPermission) return null;

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Videos,
        allowsEditing: true,
        quality: 0.8,
      });

      if (!result.canceled) {
        return {
          uri: result.assets[0].uri,
          type: MediaTypes.VIDEO,
          name: `video_${Date.now()}.mp4`,
          size: result.assets[0].fileSize || 0,
          duration: result.assets[0].duration || 0,
        };
      }

      return null;
    } catch (error) {
      console.error('Error picking video:', error);
      Alert.alert('Error', 'Failed to pick video. Please try again.');
      return null;
    }
  }

  static async uploadMedia(mediaFile, uploadUrl) {
    try {
      // In a real app, you would upload to your backend
      // For demo purposes, we'll simulate the upload
      const formData = new FormData();
      formData.append('file', {
        uri: mediaFile.uri,
        type: mediaFile.type,
        name: mediaFile.name,
      });

      // Simulate upload delay
      await new Promise(resolve => setTimeout(resolve, 2000));

      // Return simulated upload result
      return {
        success: true,
        url: `https://example.com/uploads/${mediaFile.name}`,
        id: `media_${Date.now()}`,
      };
    } catch (error) {
      console.error('Error uploading media:', error);
      throw new Error('Failed to upload media file');
    }
  }

  static formatFileSize(bytes) {
    if (bytes === 0) return '0 Bytes';
    
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  }

  static validateFileSize(file, maxSizeMB = 10) {
    const maxSizeBytes = maxSizeMB * 1024 * 1024;
    return file.size <= maxSizeBytes;
  }

  static validateFileType(file, allowedTypes) {
    return allowedTypes.includes(file.type);
  }

  static getMediaIcon(type) {
    switch (type) {
      case MediaTypes.IMAGE:
        return 'image';
      case MediaTypes.AUDIO:
        return 'musical-notes';
      case MediaTypes.VIDEO:
        return 'videocam';
      case MediaTypes.DOCUMENT:
        return 'document';
      default:
        return 'attach';
    }
  }

  static async showMediaOptions() {
    return new Promise((resolve) => {
      Alert.alert(
        'Select Media',
        'Choose the type of media you want to add',
        [
          { text: 'Camera', onPress: () => resolve('camera') },
          { text: 'Photo Library', onPress: () => resolve('photo') },
          { text: 'Audio', onPress: () => resolve('audio') },
          { text: 'Video', onPress: () => resolve('video') },
          { text: 'Cancel', style: 'cancel', onPress: () => resolve(null) },
        ]
      );
    });
  }
}
