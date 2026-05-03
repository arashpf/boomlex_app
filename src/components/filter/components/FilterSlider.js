// components/FilterSlider.js
import React, { useRef, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialIcons';
import { formatNumberWithWords } from '../utils/formatters';

const FilterSlider = ({
  selectedCategory,
  selectedNeighborhoods,
  selectedFeatures,
  rangeFilters,
  sortBy,
  hasActiveFilters,
  onFilterModalOpen,
  onFilterModalOpenForCategory,
  onCategoryRemove,
  onNeighborhoodRemove,
  onFeatureRemove,
  onRangeFilterRemove,
  onSortRemove,
  onResetAll,
  getSortDisplayText,
  activeFiltersCount,
  fieldValues = {},
  activeFieldFilters = [],
  onFieldFilterRemove,
  categoryFields = {},
}) => {
  
  const scrollViewRef = useRef(null);

  const formatFieldDisplayText = (field) => {
    let displayText = '';
    
    if (field.isRange) {
      const { min, max } = field.value || {};
      
      if (min && min !== '' && min !== '0' && max && max !== '' && max !== '0') {
        displayText = `${field.name}: از ${formatNumberWithWords(min)} تا ${formatNumberWithWords(max)}`;
      } else if (min && min !== '' && min !== '0') {
        displayText = `${field.name}: از ${formatNumberWithWords(min)}`;
      } else if (max && max !== '' && max !== '0') {
        displayText = `${field.name}: تا ${formatNumberWithWords(max)}`;
      }
    } else {
      const fieldConfig = (categoryFields.predefine || []).find(f => f.slug === field.slug);
      if (fieldConfig) {
        const selectedOption = fieldConfig.options?.find(opt => 
          opt.value === field.value || opt.id === field.value
        );
        if (selectedOption) {
          displayText = `${field.name}: ${selectedOption.label || selectedOption.value || selectedOption.name}`;
        } else if (field.value) {
          displayText = `${field.name}: ${field.value}`;
        }
      } else {
        displayText = field.name;
      }
    }
    
    if (field.unit && displayText) {
      displayText += ` ${field.unit}`;
    }
    
    return displayText;
  };

  // همیشه اسکرول به راست (آخرین آیتم)
  useEffect(() => {
    if (scrollViewRef.current) {
      setTimeout(() => {
        scrollViewRef.current?.scrollToEnd({ animated: true });
      }, 100);
    }
  }, [activeFiltersCount, selectedCategory, selectedNeighborhoods, selectedFeatures]);

  return (
    <View style={styles.filterSlider}>
      <ScrollView 
        ref={scrollViewRef}
        horizontal 
        showsHorizontalScrollIndicator={false}
        style={styles.selectedFiltersScroll}
        contentContainerStyle={styles.scrollContent}
      >
        {/* چیپ‌ها به ترتیب از راست به چپ (آخرین آیتم دکمه فیلترهاست) */}
        
        {/* Clear All Button */}
        {activeFiltersCount > 1 && (
          <TouchableOpacity 
            style={styles.filterChip}
            onPress={onResetAll}
          >
            <Text style={styles.filterChipText}>حذف همه</Text>
            <Icon name="close" size={16} color="#b92a31" style={styles.chipIcon} />
          </TouchableOpacity>
        )}
        
        {/* Selected Category */}
        {selectedCategory && (
          <TouchableOpacity 
            style={styles.filterChip}  
            onPress={onFilterModalOpenForCategory}
          >
            <Text style={styles.filterChipText}>
              {selectedCategory.name || selectedCategory.title}
            </Text>
            <TouchableOpacity 
              onPress={(e) => {
                e.stopPropagation();
                onCategoryRemove();
              }}
            >
              <Icon name="close" size={16} color="#b92a31" style={styles.chipIcon} />
            </TouchableOpacity>
          </TouchableOpacity>
        )}

        {/* Selected Neighborhoods */}
        {selectedNeighborhoods && selectedNeighborhoods.map((neighborhood) => (
          <TouchableOpacity
            key={`neighborhood-${neighborhood.id}`}
            style={styles.filterChip}
            onPress={() => onNeighborhoodRemove(neighborhood)}
          >
            <Text style={styles.filterChipText}>
              محله: {neighborhood.name || neighborhood.label || neighborhood.title}
            </Text>
            <Icon name="close" size={16} color="#b92a31" style={styles.chipIcon} />
          </TouchableOpacity>
        ))}

        {/* Selected Features */}
        {selectedFeatures && selectedFeatures.map((feature) => (
          <TouchableOpacity
            key={`feature-${feature.value || feature.id}`}
            style={styles.filterChip}
            onPress={() => onFeatureRemove(feature)}
          >
            <Text style={styles.filterChipText}>
              دارای {feature.name || feature.value || feature.label}
            </Text>
            <Icon name="close" size={16} color="#b92a31" style={styles.chipIcon} />
          </TouchableOpacity>
        ))}

        {/* Range Filters */}
        {rangeFilters && rangeFilters.map((filter) => {
          if (filter.low !== '' || filter.high !== '') {
            let label = `${filter.name}: `;
            
            if (filter.low !== '' && filter.high !== '') {
              label += `${formatNumberWithWords(filter.low)} تا ${formatNumberWithWords(filter.high)} ${filter.unit || ''}`;
            } else if (filter.low !== '') {
              label += `از ${formatNumberWithWords(filter.low)} ${filter.unit || ''}`;
            } else if (filter.high !== '') {
              label += `تا ${formatNumberWithWords(filter.high)} ${filter.unit || ''}`;
            }
            
            return (
              <TouchableOpacity
                key={`range-${filter.id}`}
                style={styles.filterChip}
                onPress={() => onRangeFilterRemove(filter.id, 'low', '')}
              >
                <Text style={styles.filterChipText}>{label}</Text>
                <Icon name="close" size={16} color="#b92a31" style={styles.chipIcon} />
              </TouchableOpacity>
            );
          }
          return null;
        }).filter(Boolean)}

        {/* Sort Filter */}
        {sortBy && sortBy !== 'newest' && (
          <TouchableOpacity
            style={styles.filterChip}
            onPress={onSortRemove}
          >
            <Text style={styles.filterChipText}>مرتب‌سازی: {getSortDisplayText()}</Text>
            <Icon name="close" size={16} color="#b92a31" style={styles.chipIcon} />
          </TouchableOpacity>
        )}

        {/* Field Filters */}
        {activeFieldFilters && activeFieldFilters.map((field) => {
          const displayText = formatFieldDisplayText(field);
          if (displayText) {
            return (
              <TouchableOpacity
                key={`field-${field.slug}`}
                style={styles.filterChip}
                onPress={() => onFieldFilterRemove(field.slug)}
              >
                <Text style={styles.filterChipText}>{displayText}</Text>
                <Icon name="close" size={16} color="#b92a31" style={styles.chipIcon} />
              </TouchableOpacity>
            );
          }
          return null;
        }).filter(Boolean)}

        {/* دکمه فیلترها - همیشه آخرین آیتم (سمت راست) */}
        <TouchableOpacity 
          style={styles.filterButton}
          onPress={onFilterModalOpen}
        >
          <Text style={styles.filterButtonText}>فیلترها</Text>
          {activeFiltersCount > 0 && (
            <View style={styles.filterCountBadge}>
              <Text style={styles.filterCountText}>
                {activeFiltersCount}
              </Text>
            </View>
          )}
        </TouchableOpacity>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  filterSlider: {
    flexDirection: 'row',
    alignItems: 'center',
    // backgroundColor: 'red',
    paddingVertical: 2,
    paddingHorizontal: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#e9ecef',
    minHeight: 60,
  },
  selectedFiltersScroll: {
    flex: 1,
  },
  scrollContent: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 1,
  },
  // استایل یکسان برای همه چیپ‌ها
  filterChip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'white',
    paddingHorizontal: 16,
    paddingVertical: 5,
    borderRadius: 8,
    borderWidth: 1.5,
    borderColor: '#b92a31',
    marginRight: 8,
    height: 40,
  },
  filterChipText: {
    fontSize: 14,
    color: '#b92a31',
    fontFamily: 'iransans',
    fontWeight: '500',
    marginRight: 8,
  },
  chipIcon: {
    marginLeft: 4,
  },
  // استایل دکمه فیلترها
  filterButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'white',
    paddingHorizontal: 16,
    paddingVertical: 5,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#b92a31',
    marginRight: 8,
    position: 'relative',
    height: 40,
  },
  filterButtonText: {
    fontSize: 14,
    color: '#b92a31',
    fontFamily: 'iransans',
    fontWeight: '500',
  },
  filterCountBadge: {
    position: 'absolute',
    top: -3,
    right: -8,
    backgroundColor: '#b92a31',
    borderRadius: 12,
    minWidth: 20,
    height: 20,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: 'white',
  },
  filterCountText: {
    color: 'white',
    fontSize: 10,
    fontFamily: 'iransans',
    fontWeight: 'bold',
    paddingHorizontal: 4,
  },
});

export default FilterSlider;