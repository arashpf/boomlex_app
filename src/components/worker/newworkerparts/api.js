// newworkerparts/api.js
import axios from 'axios';
import {Alert } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

const API_BASE = 'https://api.ajur.app/api';

// ==================== Get User's Draft ====================
export const getUserDraft = async () => {
  try {
    const token = await AsyncStorage.getItem('id_token');
    if (!token) return null;

    const response = await axios.get(`${API_BASE}/get-user-draft`, {
      params: { token },
    });

    if (response.data && response.data.worker) {
      return response.data.worker;
    }
    return null;
  } catch (error) {
    // 404 means no draft found - this is expected
    if (error.response?.status === 404) {
      return null;
    }
    console.error('Error fetching draft:', error);
    return null;
  }
};

// ==================== Create/Update Draft (via post-model-with-images) ====================
export const saveDraft = async (data) => {
  try {
    const token = await AsyncStorage.getItem('id_token');
    const cellphone = await AsyncStorage.getItem('cellphone');

    const params = {
      token,
      category_id: data.category_id || null,
      title: data.title || '',
      description: data.description || '',
      note: data.note || '',
      properties: JSON.stringify(data.properties || []),
      status: 3, // Draft status
      phone: cellphone || '000',
    };

    // If we have a draft ID, use it as exid for update
    if (data.draft_id) {
      params.exid = data.draft_id;
    }

    const response = await axios.post(
      `${API_BASE}/post-model-with-images`,
      {}, // Empty form data for draft (no files)
      { params }
    );

    return response.data.worker;
  } catch (error) {
    console.error('Error saving draft:', error);
    throw error;
  }
};

// ==================== Upload Single Image to Draft ====================
export const uploadImageToDraft = async (draftId, imageUri, mimeType) => {
  try {
    const token = await AsyncStorage.getItem('id_token');
    
    const formData = new FormData();
    const fileName = `draft_${draftId}_image_${Date.now()}.jpg`;
    
    formData.append('image[]', {
      uri: imageUri,
      name: fileName,
      type: mimeType || 'image/jpeg',
    });

    const response = await axios.post(
      `${API_BASE}/upload-image`,
      formData,
      {
        params: {
          token,
          worker_id: draftId,
        },
        headers: {
          'Content-Type': 'multipart/form-data',
        },
        onUploadProgress: (progressEvent) => {
          // Progress callback can be handled by the component
        },
      }
    );

    return response.data;
  } catch (error) {
    console.error('Error uploading image to draft:', error);
    throw error;
  }
};

// ==================== Upload Single Video to Draft ====================
export const uploadVideoToDraft = async (draftId, videoUri, mimeType, onProgress) => {
  try {
    const token = await AsyncStorage.getItem('id_token');
    
    const formData = new FormData();
    const fileName = `draft_${draftId}_video_${Date.now()}.mp4`;
    
    formData.append('video[]', {
      uri: videoUri,
      name: fileName,
      type: mimeType || 'video/mp4',
    });

    const response = await axios.post(
      `${API_BASE}/upload-video`,
      formData,
      {
        params: {
          token,
          worker_id: draftId,
        },
        headers: {
          'Content-Type': 'multipart/form-data',
        },
        onUploadProgress: (progressEvent) => {
          const progress = Math.floor((progressEvent.loaded * 100) / progressEvent.total);
          if (onProgress) onProgress(progress);
        },
      }
    );

    return response.data;
  } catch (error) {
    console.error('Error uploading video to draft:', error);
    throw error;
  }
};

// ==================== Delete Single Image from Draft ====================
export const deleteImageFromDraft = async (imageId) => {
  try {
    const token = await AsyncStorage.getItem('id_token');

    const response = await axios.delete(`${API_BASE}/delete-image`, {
      params: {
        token,
        image_id: imageId,
      },
    });

    return response.data;
  } catch (error) {
    console.error('Error deleting image:', error);
    throw error;
  }
};

// ==================== Delete Single Video from Draft ====================
export const deleteVideoFromDraft = async (videoId) => {
  try {
    const token = await AsyncStorage.getItem('id_token');

    const response = await axios.delete(`${API_BASE}/delete-video`, {
      params: {
        token,
        video_id: videoId,
      },
    });

    return response.data;
  } catch (error) {
    console.error('Error deleting video:', error);
    throw error;
  }
};

// ==================== Delete Entire Draft ====================
export const deleteDraft = async (draftId) => {
  try {
    const token = await AsyncStorage.getItem('id_token');

    const response = await axios.delete(`${API_BASE}/delete-property`, {
      params: {
        token,
        worker_id: draftId,
      },
    });

    return response.data;
  } catch (error) {
    console.error('Error deleting draft:', error);
    throw error;
  }
};

// ==================== Finalize Draft (Publish) ====================
// در api.js
export const finalizeDraft = async (draftId, data) => {
    try {
      const token = await AsyncStorage.getItem('id_token');
  
      const response = await axios.post(
        `${API_BASE}/post-model-with-images`,
        {},
        {
          params: {
            token,
            exid: draftId,
            category_id: data.category_id,
            title: data.title || '',
            description: data.description || '',
            note: data.note || '',
            properties: JSON.stringify(data.properties || []),
            status: 1, // Published
            phone: data.phone || '000',
          },
        }
      );
  
      return response.data.worker;
    } catch (error) {
      console.error('Error finalizing draft:', error);
      throw error;
    }
  };

// ==================== Get Property for Edit ====================
export const getPropertyById = async (propertyId) => {
  try {
    const token = await AsyncStorage.getItem('id_token');

    const response = await axios.get(`${API_BASE}/get-property`, {
      params: {
        token,
        worker_id: propertyId,
      },
    });

    return response.data.worker;
  } catch (error) {
    console.error('Error loading property:', error);
    throw error;
  }
};