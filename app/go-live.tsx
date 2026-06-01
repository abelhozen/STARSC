import { Ionicons } from '@expo/vector-icons';
import { CameraType, CameraView, useCameraPermissions } from 'expo-camera';
import { useRouter } from 'expo-router';
import React, { useRef, useState } from 'react';
import {
    Alert,
    Dimensions,
    StyleSheet,
    Text,
    TouchableOpacity,
    View
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Colors from '../constants/Colors';
import { useAuth } from '../contexts/AuthContext';

const { width, height } = Dimensions.get('window');

export default function GoLiveScreen() {
  const router = useRouter();
  const { user } = useAuth();
  const [facing, setFacing] = useState<CameraType>('front');
  const [permission, requestPermission] = useCameraPermissions();
  const [isRecording, setIsRecording] = useState(false);
  const [isPreparingToGoLive, setIsPreparingToGoLive] = useState(false);
  const cameraRef = useRef<CameraView>(null);

  if (!permission) {
    // Camera permissions are still loading.
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.permissionContainer}>
          <Ionicons name="camera-outline" size={80} color={Colors.starC.textSecondary} />
          <Text style={styles.permissionText}>Loading camera...</Text>
        </View>
      </SafeAreaView>
    );
  }

  if (!permission.granted) {
    // Camera permissions are not granted yet.
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.permissionContainer}>
          <Ionicons name="camera-outline" size={80} color={Colors.starC.textSecondary} />
          <Text style={styles.permissionTitle}>Camera Permission Required</Text>
          <Text style={styles.permissionDescription}>
            We need access to your camera to start live streaming
          </Text>
          <TouchableOpacity style={styles.permissionButton} onPress={requestPermission}>
            <Text style={styles.permissionButtonText}>Grant Permission</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  const toggleCameraFacing = () => {
    setFacing(current => (current === 'back' ? 'front' : 'back'));
  };

  const handleStartLive = async () => {
    try {
      setIsPreparingToGoLive(true);
      
      // TODO: Implement actual live streaming logic
      // For now, just simulate going live
      await new Promise(resolve => setTimeout(resolve, 2000)); // Simulate preparation
      
      Alert.alert(
        'Go Live!',
        'Your live stream has started! This is a demo - real streaming would be implemented with a streaming service.',
        [
          {
            text: 'End Stream',
            onPress: () => router.back(),
          },
          {
            text: 'Continue Streaming',
            style: 'cancel',
          },
        ]
      );
    } catch (error) {
      Alert.alert('Error', 'Failed to start live stream. Please try again.');
    } finally {
      setIsPreparingToGoLive(false);
    }
  };

  const handleClose = () => {
    if (isRecording) {
      Alert.alert(
        'End Live Stream?',
        'Are you sure you want to end your live stream?',
        [
          { text: 'Cancel', style: 'cancel' },
          { text: 'End Stream', style: 'destructive', onPress: () => router.back() },
        ]
      );
    } else {
      router.back();
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* Camera View */}
      <CameraView 
        style={styles.camera} 
        facing={facing}
        ref={cameraRef}
      >
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity style={styles.closeButton} onPress={handleClose}>
            <Ionicons name="close" size={28} color={Colors.starC.text} />
          </TouchableOpacity>
          <View style={styles.headerCenter}>
            <Text style={styles.headerTitle}>Go Live</Text>
            <Text style={styles.headerSubtitle}>@{user?.username}</Text>
          </View>
          <TouchableOpacity style={styles.flipButton} onPress={toggleCameraFacing}>
            <Ionicons name="camera-reverse" size={28} color={Colors.starC.text} />
          </TouchableOpacity>
        </View>

        {/* Live Indicator */}
        {isRecording && (
          <View style={styles.liveIndicator}>
            <View style={styles.liveDot} />
            <Text style={styles.liveText}>LIVE</Text>
          </View>
        )}

        {/* Controls */}
        <View style={styles.controls}>
          {/* Camera Flip Button */}
          <TouchableOpacity style={styles.controlButton} onPress={toggleCameraFacing}>
            <Ionicons 
              name="camera-reverse-outline" 
              size={24} 
              color={Colors.starC.text} 
            />
          </TouchableOpacity>

          {/* Go Live Button */}
          <TouchableOpacity 
            style={[
              styles.goLiveButton, 
              isRecording && styles.goLiveButtonActive,
              isPreparingToGoLive && styles.goLiveButtonPreparing
            ]} 
            onPress={handleStartLive}
            disabled={isPreparingToGoLive}
          >
            {isPreparingToGoLive ? (
              <>
                <Ionicons name="hourglass" size={32} color={Colors.starC.text} />
                <Text style={styles.goLiveButtonText}>Preparing...</Text>
              </>
            ) : isRecording ? (
              <>
                <Ionicons name="stop" size={32} color={Colors.starC.text} />
                <Text style={styles.goLiveButtonText}>End Live</Text>
              </>
            ) : (
              <>
                <Ionicons name="radio" size={32} color={Colors.starC.text} />
                <Text style={styles.goLiveButtonText}>Go Live</Text>
              </>
            )}
          </TouchableOpacity>

          {/* Settings Button */}
          <TouchableOpacity style={styles.controlButton}>
            <Ionicons 
              name="settings-outline" 
              size={24} 
              color={Colors.starC.text} 
            />
          </TouchableOpacity>
        </View>

        {/* Instructions */}
        {!isRecording && (
          <View style={styles.instructions}>
            <Text style={styles.instructionTitle}>Ready to go live?</Text>
            <Text style={styles.instructionText}>
              Make sure you have good lighting and a stable internet connection
            </Text>
          </View>
        )}
      </CameraView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.starC.background,
  },
  camera: {
    flex: 1,
    justifyContent: 'space-between',
  },
  permissionContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  permissionTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: Colors.starC.text,
    marginTop: 20,
    marginBottom: 10,
    textAlign: 'center',
  },
  permissionDescription: {
    fontSize: 16,
    color: Colors.starC.textSecondary,
    textAlign: 'center',
    marginBottom: 30,
    lineHeight: 24,
  },
  permissionText: {
    fontSize: 18,
    color: Colors.starC.textSecondary,
    marginTop: 20,
  },
  permissionButton: {
    backgroundColor: Colors.starC.primary,
    paddingVertical: 15,
    paddingHorizontal: 30,
    borderRadius: 12,
  },
  permissionButtonText: {
    color: Colors.starC.background,
    fontSize: 18,
    fontWeight: 'bold',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 15,
    backgroundColor: 'rgba(0,0,0,0.3)',
  },
  closeButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerCenter: {
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: Colors.starC.text,
    textShadowColor: 'rgba(0,0,0,0.75)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 3,
  },
  headerSubtitle: {
    fontSize: 14,
    color: Colors.starC.textSecondary,
    textShadowColor: 'rgba(0,0,0,0.75)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 3,
  },
  flipButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  liveIndicator: {
    position: 'absolute',
    top: 80,
    left: 20,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FF4444',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
  },
  liveDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: Colors.starC.text,
    marginRight: 6,
  },
  liveText: {
    color: Colors.starC.text,
    fontSize: 12,
    fontWeight: 'bold',
  },
  controls: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    paddingHorizontal: 40,
    paddingBottom: 40,
    backgroundColor: 'rgba(0,0,0,0.3)',
  },
  controlButton: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: Colors.starC.surface,
  },
  goLiveButton: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: Colors.starC.primary,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 4,
    borderColor: Colors.starC.text,
    elevation: 5,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
  },
  goLiveButtonActive: {
    backgroundColor: '#FF4444',
  },
  goLiveButtonPreparing: {
    backgroundColor: Colors.starC.textSecondary,
  },
  goLiveButtonText: {
    color: Colors.starC.text,
    fontSize: 14,
    fontWeight: 'bold',
    marginTop: 4,
    textShadowColor: 'rgba(0,0,0,0.5)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 2,
  },
  instructions: {
    position: 'absolute',
    bottom: 200,
    left: 20,
    right: 20,
    backgroundColor: 'rgba(0,0,0,0.7)',
    padding: 20,
    borderRadius: 12,
    alignItems: 'center',
  },
  instructionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: Colors.starC.text,
    marginBottom: 8,
    textAlign: 'center',
  },
  instructionText: {
    fontSize: 14,
    color: Colors.starC.textSecondary,
    textAlign: 'center',
    lineHeight: 20,
  },
});
