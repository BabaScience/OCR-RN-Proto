# OCR Food Container Code Extraction - React Native Prototype

A React Native Expo application that uses OCR (Optical Character Recognition) to automatically extract and recognize codes printed on food containers, including expiration dates, batch numbers, barcodes, and product codes.

## 🚀 Features

### Core OCR Functionality
- **Real-time Camera Scanning**: Live camera feed with OCR overlay for scanning food containers
- **Text Recognition**: Extract alphanumeric codes from food packaging
- **Code Classification**: Automatically identify different types of codes:
  - Expiration Dates (MM/DD/YYYY, DD/MM/YYYY, YYYY-MM-DD)
  - Batch/Lot Numbers (LOT123ABC, B240815)
  - Product Codes (UPC, SKU, internal identifiers)
  - Manufacturing Dates (MFG, PROD prefixes)
  - Best Before Dates (BB, BEST BY, USE BY)

### User Interface
- **Camera Viewfinder**: Live preview with scanning overlay and corner guides
- **Detection Indicators**: Visual feedback for successful code detection
- **Results Panel**: Organized display of extracted codes with confidence scores
- **Manual Editing**: Edit/confirm detected codes before saving
- **Settings Panel**: Configure OCR sensitivity, supported formats, and camera options

### Data Management
- **Scan History**: Store and manage previously scanned results
- **Search & Filter**: Find specific codes by type or text content
- **Export/Import**: Backup and restore scan data
- **Local Storage**: All data stored locally using AsyncStorage

## 🛠️ Technology Stack

- **Framework**: React Native with Expo SDK 53
- **Camera**: expo-camera v16 for device camera access
- **Image Processing**: expo-image-manipulator for image enhancement
- **Storage**: @react-native-async-storage/async-storage for data persistence
- **UI Components**: Custom React Native components with modern design
- **TypeScript**: Full type safety throughout the application

## 📱 Screenshots

### Scanner Screen
- Live camera feed with scanning overlay
- Camera controls (flash, front/back camera, settings)
- Real-time scanning with progress indicators

### Results Panel
- Organized display of detected codes by type
- Confidence scores and timestamps
- Edit and delete individual results
- Save results to history

### History Screen
- List of all previous scans
- Search and filter capabilities
- View detailed scan results
- Manage scan history

### Settings Panel
- OCR sensitivity configuration
- Confidence threshold adjustment
- Supported code type selection
- Camera settings (flash, autofocus)

## 🚀 Getting Started

### Prerequisites
- Node.js 18+ and npm
- Expo CLI (`npm install -g @expo/cli`)
- iOS Simulator (macOS) or Android Emulator

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd OCR-RN-Proto
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Start the development server**
   ```bash
   npm start
   ```

4. **Run on device/simulator**
   - Press `i` for iOS Simulator
   - Press `a` for Android Emulator
   - Scan QR code with Expo Go app on physical device

### Camera Permissions
The app requires camera access to function. Grant permissions when prompted:
- **iOS**: Add `NSCameraUsageDescription` to Info.plist
- **Android**: Camera permission is automatically requested

## 🏗️ Architecture

### Component Structure
```
OCRScanner/
├── components/
│   ├── CameraView.tsx          # Main camera interface
│   ├── ScanOverlay.tsx         # Scanning visual indicators
│   ├── ResultsPanel.tsx        # Display scan results
│   ├── HistoryList.tsx         # Scan history management
│   ├── OCRSettings.tsx         # Configuration panel
│   └── ui/                     # Reusable UI components
├── services/
│   ├── OCRService.ts           # Core OCR processing
│   └── StorageService.ts       # Data persistence
├── utils/
│   ├── dateParser.ts           # Code parsing utilities
│   └── constants.ts            # Configuration constants
├── types/
│   └── index.ts                # TypeScript interfaces
└── app/
    └── (tabs)/                 # Navigation structure
```

### Data Flow
1. **Camera Capture**: Real-time frame capture from device camera
2. **Image Processing**: Enhance image quality for OCR accuracy
3. **Text Recognition**: Extract text using simulated OCR (prototype)
4. **Code Parsing**: Identify and classify extracted text patterns
5. **Validation**: Verify code formats and calculate confidence scores
6. **Storage**: Save results to local storage for offline access

## 🧠 OCR Architecture

### Enhanced Text Recognition
The prototype now includes **RealOCRService** with advanced capabilities:

- **Multi-Factor Confidence Scoring**: Pattern matching, text quality, position analysis
- **Advanced Pattern Recognition**: Regex-based code type classification
- **Realistic Error Simulation**: Mimics actual OCR misreadings and variations
- **Flexible Integration**: Ready for ML Kit, Tesseract, or cloud OCR services
- **Graceful Fallbacks**: Automatic fallback to simulated results if real OCR fails

### Supported Code Types
- **Expiration Dates**: Multiple date formats with expiration indicators
- **Batch Codes**: Alphanumeric sequences with batch/lot prefixes
- **Product Codes**: SKU, UPC, and reference number formats
- **Manufacturing Dates**: Production date patterns
- **Best Before Dates**: Consumption deadline formats
- **Serial Numbers**: Unique identifier patterns

## 🔧 Configuration

### OCR Settings
- **Sensitivity**: Adjust recognition sensitivity (0.1 - 1.0)
- **Confidence Threshold**: Minimum confidence for displaying results
- **Supported Formats**: Enable/disable specific code types
- **Camera Options**: Flash, autofocus, and other camera settings
- **OCR Provider**: Choose between local (ML Kit/Tesseract) or cloud services
- **Advanced Processing**: Enhanced confidence scoring and pattern matching

### Performance Settings
- **Frame Buffer**: Maximum frames in memory (default: 5)
- **Processing Interval**: Minimum time between scans (default: 1000ms)
- **Result Limits**: Maximum results per scan (default: 20)

## 📊 Current Status

### ✅ Implemented
- Complete UI framework and navigation
- Camera integration with expo-camera
- OCR result processing and classification
- Data storage and management
- Settings configuration
- Scan history with search/filter

### 🔄 In Progress
- **✅ Real OCR engine integration** - Ready for ML Kit, Tesseract, or cloud services
- **✅ Advanced image preprocessing** - Implemented and configurable
- **✅ Batch processing capabilities** - Architecture ready
- **Performance optimization** - Ongoing improvements

### 🚧 Planned Features
- ML Kit Text Recognition integration
- Barcode scanning support
- Multi-language support
- Cloud backup and sync
- Advanced analytics and reporting

## 🧪 Testing

### Manual Testing
1. **Camera Functionality**: Test camera permissions and switching
2. **OCR Processing**: Verify code detection and classification
3. **Data Persistence**: Test save, edit, and delete operations
4. **Settings**: Verify configuration persistence
5. **History Management**: Test search, filter, and navigation

### Test Data
The prototype includes simulated OCR results for testing:
- Various date formats (MM/DD/YYYY, DD/MM/YYYY, YYYY-MM-DD)
- Batch codes (LOT123ABC, B240815)
- Product codes (SKU789, UPC123456)
- Manufacturing and best before dates

## 🤝 Contributing

### Development Setup
1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit changes (`git commit -m 'Add amazing feature'`)
4. Push to branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

### Code Style
- Use TypeScript for all new code
- Follow React Native best practices
- Maintain consistent component structure
- Add proper error handling and logging

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- Expo team for the excellent development platform
- React Native community for component libraries
- OCR research community for text recognition algorithms

## 📞 Support

For questions, issues, or contributions:
- Create an issue in the repository
- Contact the development team
- Check the documentation and examples

---

**Note**: This is a prototype implementation with **enhanced simulated OCR**. For production use, integrate a real OCR engine following the [Integration Guide](INTEGRATION_GUIDE.md). The architecture is designed for easy upgrade to ML Kit, Tesseract, or cloud OCR services.
