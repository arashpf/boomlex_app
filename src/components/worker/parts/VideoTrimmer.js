import React, {useState, useEffect} from 'react';
import {
  View,
  Button,
  Text,
  StyleSheet,
  Modal,
  TouchableOpacity,
  Dimensions,
} from 'react-native';
import Spinner from 'react-native-spinkit';
import VideoPlayer from 'react-native-video'; // For video playback
import {Video, getVideoMetaData} from 'react-native-compressor'; // For video compression and metadata
import Icon from 'react-native-vector-icons/Ionicons'; // Import icon library

const VideoTrimmer = ({videoUri, onTrimmedAndCompressed}) => {
  const [isProcessing, setIsProcessing] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (videoUri) {
      setModalVisible(true); // Automatically open the modal when a video is provided
    }
  }, [videoUri]);

  const calculateBitrate = metadata => {
    const {size, duration} = metadata; // size in KB, duration in seconds
    const sizeInKilobits = (size * 8) / 1000; // Convert size from KB to kilobits
    const bitrate = sizeInKilobits / duration; // Calculate bitrate in kbps
    return bitrate.toFixed(2); // Round to 2 decimal places
  };

  const handleCompress = async () => {
    setPaused(true);
    setIsProcessing(true);

    try {
      console.log('Fetching video metadata...');
      const metaData = await getVideoMetaData(videoUri);
      console.log('Video metadata:', metaData);

      const bitrate = calculateBitrate(metaData);
      console.log(`Calculated Bitrate: ${bitrate} kbps`);

      // Decide to compress or not based on bitrate (e.g., threshold: 5000 kbps)
      if (bitrate > 5000) {
        console.log('Compressing video...');
        const compressedVideoUri = await Video.compress(videoUri, {
          compressionMethod: 'auto',
          maxWidth: 1280,
          quality: 'high',
          maxBitrate: 8000,
        });

        console.log('Compression successful:', compressedVideoUri);
        onTrimmedAndCompressed(compressedVideoUri);
      } else {
        console.log('Video bitrate is acceptable; skipping compression.');
        onTrimmedAndCompressed(videoUri);
      }
    } catch (error) {
      console.error('Error processing video:', error);
    } finally {
      setIsProcessing(false);
      setModalVisible(false); // Close the modal after processing
    }
  };

  if (0) {
    return;
  } else {
  }

  return (
    <View style={styles.container}>
      <Modal
        visible={modalVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setModalVisible(false)}>
        
        {isProcessing &&
        <View style={styles.spinnerView}>
          <Spinner
            style={styles.spinner}
            isVisible={isProcessing}
            size={50}
            type="Wave"
            color="#393939"
          />
          <Text>در حال برسی ویدیو هستیم . لطفا کمی صبر کنید</Text>
        </View>
        }
        <View style={styles.modalContainer}>
          <View style={styles.modalContent}>
            {/* Close Button in Top-Left Corner */}
            <TouchableOpacity
              style={styles.closeButton}
              onPress={() => setModalVisible(false)}>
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
                <Button
                  title={isProcessing ? 'لطفا کمی صبر کنید' : 'تایید ویدیو'}
                  onPress={handleCompress}
                  disabled={isProcessing}
                />
              </>
            ) : (
              <Text>No video selected.</Text>
            )}
          </View>
        </View>
      </Modal>
    </View>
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
    position: 'relative', // Allow for absolute positioning of close button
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
    elevation: 2, // Add shadow for better visibility
  },

  spinnerView: {
      height: Dimensions.get('window').height,
      justifyContent: 'center',
      alignItems: 'center',
      backgroundColor:'white'
    },
});

export default VideoTrimmer;
