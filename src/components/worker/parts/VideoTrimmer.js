import React, {useState, useEffect} from 'react';
import {
  View,
  Button,
  Text,
  StyleSheet,
  Modal,
  TouchableOpacity,
  Dimensions,
  ActivityIndicator, // ← Add this
} from 'react-native';
// Remove Spinner import
// import Spinner from 'react-native-spinkit';
import VideoPlayer from 'react-native-video';
import {Video, getVideoMetaData} from 'react-native-compressor';
import Icon from 'react-native-vector-icons/Ionicons';

const VideoTrimmer = ({videoUri, onTrimmedAndCompressed, onUploadVideo}) => {
  const [isProcessing, setIsProcessing] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [paused, setPaused] = useState(false);
  const [compressedVideo, setCompressedVideo] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (videoUri) {
      console.log('🎬 VideoTrimmer: videoUri received:', videoUri);
      setModalVisible(true);
      setCompressedVideo(null);
      setError(null);
    }
  }, [videoUri]);

  const calculateBitrate = metadata => {
    const {size, duration} = metadata;
    const sizeInKilobits = (size * 8) / 1000;
    const bitrate = sizeInKilobits / duration;
    return bitrate.toFixed(2);
  };

  const handleCompress = async () => {
    console.log('🔄 VideoTrimmer: handleCompress called');
    setPaused(true);
    setIsProcessing(true);
    setError(null);
  
    try {
      console.log('📊 Fetching video metadata...');
      const metaData = await getVideoMetaData(videoUri);
      console.log('📊 Video metadata:', metaData);
  
      const bitrate = calculateBitrate(metaData);
      console.log(`📊 Calculated Bitrate: ${bitrate} kbps`);
  
      let finalVideoUri = videoUri;
  
      // ==================== COMPRESSION HAPPENS HERE ====================
      if (bitrate > 5000) {
        console.log('🔄 Compressing video...');
        const compressedVideoUri = await Video.compress(videoUri, {
          compressionMethod: 'auto',
          maxWidth: 1280,
          quality: 'high',
          maxBitrate: 8000,
        });
  
        console.log('✅ Compression successful:', compressedVideoUri);
        finalVideoUri = compressedVideoUri;
        setCompressedVideo(compressedVideoUri);
      } else {
        console.log('✅ Video bitrate is acceptable; skipping compression.');
      }
  
      // Step 1: Add compressed video to local state
      console.log('📤 Calling onTrimmedAndCompressed with:', finalVideoUri);
      onTrimmedAndCompressed(finalVideoUri);
      
      // Step 2: Upload to server
      if (onUploadVideo && finalVideoUri) {
        console.log('📤 Calling onUploadVideo with:', finalVideoUri);
        try {
          await onUploadVideo(finalVideoUri);
          console.log('✅ Video uploaded successfully');
        } catch (uploadError) {
          console.error('❌ Upload error in VideoTrimmer:', uploadError);
          setError(uploadError.message || 'خطا در آپلود ویدیو');
          setIsProcessing(false);
          return;
        }
      }
      
      console.log('✅ Closing modal');
      setModalVisible(false);
      setIsProcessing(false);
      
    } catch (error) {
      console.error('❌ Error processing video:', error);
      setError(error.message || 'خطا در پردازش ویدیو');
      setIsProcessing(false);
    }
  };

  const handleSkip = () => {
    console.log('⏭️ VideoTrimmer: Skip button pressed');
    onTrimmedAndCompressed(videoUri);
    if (onUploadVideo) {
      onUploadVideo(videoUri);
    }
    setModalVisible(false);
  };

  return (
    <Modal
      visible={modalVisible}
      transparent
      animationType="slide"
      onRequestClose={() => {
        console.log('❌ Modal closed by user');
        onTrimmedAndCompressed(videoUri);
        if (onUploadVideo) {
          onUploadVideo(videoUri);
        }
        setModalVisible(false);
      }}
    >
      {isProcessing && (
        <View style={styles.spinnerView}>
          <ActivityIndicator size="large" color="#a92b31" />
          <Text style={styles.spinnerText}>در حال برسی ویدیو هستیم . لطفا کمی صبر کنید</Text>
        </View>
      )}
      
      <View style={styles.modalContainer}>
        <View style={styles.modalContent}>
          <TouchableOpacity
            style={styles.closeButton}
            onPress={handleSkip}
          >
            <Icon name="close" size={24} color="black" />
          </TouchableOpacity>

          {videoUri ? (
            <>
              <VideoPlayer
                source={{uri: videoUri}}
                style={styles.video}
                controls
                resizeMode="contain"
                paused={paused}
                muted={paused}
              />
              
              {error && (
                <View style={styles.errorContainer}>
                  <Text style={styles.errorText}>{error}</Text>
                </View>
              )}
              
              <View style={styles.buttonContainer}>
                <Button
                  title={isProcessing ? 'لطفا کمی صبر کنید' : 'تایید ویدیو'}
                  onPress={handleCompress}
                  disabled={isProcessing}
                  color="#a92b31"
                />
                <Button
                  title="رد کردن"
                  onPress={handleSkip}
                  disabled={isProcessing}
                  color="#999"
                />
              </View>
            </>
          ) : (
            <Text>No video selected.</Text>
          )}
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 16,
  },
  video: {
    width: '100%',
    height: 300,
    backgroundColor: 'black',
    marginBottom: 16,
    borderRadius: 8,
  },
  modalContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
  },
  modalContent: {
    width: '90%',
    backgroundColor: 'white',
    padding: 16,
    borderRadius: 8,
    alignItems: 'center',
    position: 'relative',
  },
  closeButton: {
    position: 'absolute',
    top: 10,
    left: 10,
    backgroundColor: 'white',
    zIndex: 110,
    borderRadius: 15,
    width: 30,
    height: 30,
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 2,
  },
  spinnerView: {
    height: Dimensions.get('window').height,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.95)',
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: 100,
  },
  spinnerText: {
    fontSize: 16,
    color: '#666',
    fontFamily: 'iransans',
    marginTop: 16,
  },
  buttonContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '100%',
    gap: 10,
  },
  errorContainer: {
    backgroundColor: '#ffebee',
    padding: 10,
    borderRadius: 8,
    marginBottom: 12,
    width: '100%',
  },
  errorText: {
    color: '#c62828',
    fontSize: 14,
    fontFamily: 'iransans',
    textAlign: 'center',
  },
});

export default VideoTrimmer;