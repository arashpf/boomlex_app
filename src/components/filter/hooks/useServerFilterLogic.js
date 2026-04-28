// filter/hooks/useServerFilterLogic.js
import { useState, useCallback, useEffect } from 'react';

export const useServerFilterLogic = (onFiltersChange, options = {}) => {
  const { 
    dynamicTickFields = [],      // NEW: Dynamic tick fields from API
    initialCategory = null       // NEW: Initial category from props
  } = options;

  const [selectedCategory, setSelectedCategory] = useState(initialCategory);
  const [selectedNeighborhoods, setSelectedNeighborhoods] = useState([]);
  const [selectedFeatures, setSelectedFeatures] = useState([]);
  const [rangeFilters, setRangeFilters] = useState([]);
  const [sortBy, setSortBy] = useState('newest');
  const [filterModalVisible, setFilterModalVisible] = useState(false);
  const [activeFilterSection, setActiveFilterSection] = useState('main');

  // NEW: Handle initial category from props
  useEffect(() => {
    if (initialCategory && initialCategory.id) {
      setSelectedCategory(initialCategory);
    }
  }, [initialCategory]);

  // NEW: Get features to use - dynamic or static
  const getFeaturesToUse = () => {
    // If we have dynamic tick fields from API, use them
    if (dynamicTickFields && dynamicTickFields.length > 0) {
      console.log('🎯 Using dynamic tick fields:', dynamicTickFields.length);
      return dynamicTickFields.map(field => ({
        id: field.id,
        name: field.name,
        value: field.name,
        label: field.label || field.name
      }));
    }
    
    // Otherwise use static features (if you still want fallback)
    // You might want to import static features here or pass them as prop
    return [];
  };

  // Convert to Laravel-compatible parameters
  const getApiFilters = useCallback(() => {
    const filters = {};

    // Category
    if (selectedCategory) {
      filters.category_id = selectedCategory.id;
    }

    // Neighborhoods
    if (selectedNeighborhoods.length > 0) {
      filters.neighborhood_ids = selectedNeighborhoods.map(n => n.id);
    }

    // Features - use dynamic field names from API
    if (selectedFeatures.length > 0) {
      filters.features = selectedFeatures.map(f => f.name || f.value);
    }

    // Sort - convert to Laravel column names
    const sortMap = {
      'newest': 'created_at',
      'oldest': 'created_at_asc', 
      'most_viewed': 'views'
    };
    filters.sort_by = sortMap[sortBy] || 'created_at';

    // Range filters - convert to Laravel conventional names
    rangeFilters.forEach(filter => {
      const fieldMap = {
        'price': 'price',
        'area': 'area', 
        'room_count': 'rooms'
        // Add more mappings as needed
      };
      
      const fieldName = fieldMap[filter.value] || filter.value;
      
      if (filter.low !== '') {
        filters[`min_${fieldName}`] = filter.low;
      }
      if (filter.high !== '') {
        filters[`max_${fieldName}`] = filter.high;
      }
    });

    console.log('🔧 API Filters prepared:', filters);
    return filters;
  }, [selectedCategory, selectedNeighborhoods, selectedFeatures, rangeFilters, sortBy]);

  // Apply filters (triggers server call via parent)
  const applyFilters = useCallback(() => {
    const filters = getApiFilters();
    onFiltersChange(filters, 1);
  }, [getApiFilters, onFiltersChange]);

  // Event handlers
  const handleCategorySelect = (category) => {
    setSelectedCategory(category);
    setActiveFilterSection('main');
    
    // NEW: Reset features when category changes (important!)
    setSelectedFeatures([]);
  };

  const handleNeighborhoodToggle = (neighborhood) => {
    setSelectedNeighborhoods(prev =>
      prev.some(n => n.id === neighborhood.id)
        ? prev.filter(n => n.id !== neighborhood.id)
        : [...prev, neighborhood]
    );
  };

  const handleFeatureToggle = (feature) => {
    setSelectedFeatures(prev =>
      prev.some(f => f.value === feature.value || f.id === feature.id)
        ? prev.filter(f => f.value !== feature.value && f.id !== feature.id)
        : [...prev, feature]
    );
  };

  const handleRangeFilterChange = (fieldId, type, value) => {
    setRangeFilters(prev =>
      prev.map(f =>
        f.id === fieldId
          ? {
              ...f,
              [type]: value === '' ? '' : parseFloat(value) || '',
            }
          : f
      )
    );
  };

  const handleSortChange = (newSortBy) => {
    setSortBy(newSortBy);
  };

  const handleResetAll = () => {
    setSelectedNeighborhoods([]);
    setSelectedFeatures([]);
    setRangeFilters(
      rangeFilters.map(field => ({
        ...field,
        low: '',
        high: '',
      }))
    );
    setSortBy('newest');
  };

  const hasActiveFilters = () => {
    return selectedNeighborhoods.length > 0 ||
      selectedFeatures.length > 0 ||
      rangeFilters.some(filter => filter.low !== '' || filter.high !== '') ||
      sortBy !== 'newest';
  };

  const getSortDisplayText = (sortValue = null) => {
    const sortValueToCheck = sortValue || sortBy;
    const sortTexts = {
      newest: 'جدیدترین',
      oldest: 'قدیمی ترین',
      most_viewed: 'پر بازدید ترین',
    };
    return sortTexts[sortValueToCheck] || 'مرتب‌سازی';
  };

  // NEW: Get available features for UI components
  const availableFeatures = getFeaturesToUse();

  return {
    selectedCategory,
    selectedNeighborhoods,
    selectedFeatures,
    rangeFilters,
    sortBy,
    filterModalVisible,
    activeFilterSection,
    setFilterModalVisible,
    setActiveFilterSection, // Make sure this is exported
    getApiFilters,
    applyFilters,
    handleCategorySelect,
    handleNeighborhoodToggle,
    handleFeatureToggle,
    handleRangeFilterChange,
    handleSortChange,
    handleResetAll,
    hasActiveFilters,
    getSortDisplayText,
    // NEW: Export available features
    availableFeatures,
  };
};