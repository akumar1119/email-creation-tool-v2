# OpenText Email Creation Tool - Enhanced Cadence Generator

A React-based tool for generating compelling outreach emails and complete email cadences for mid-market prospects using AI-powered content generation.

## 🚀 New Features (Latest Update)

### ✅ LinkedIn Message Integration in Cadence Mode
- **LinkedIn Direct Message**: Now included in Full Cadence mode alongside the 5-email sequence
- **Complementary Messaging**: LinkedIn message designed to complement email outreach
- **Character Tracking**: Real-time character count for LinkedIn messages (300 char limit recommended)
- **Copy Functionality**: Individual copy button for LinkedIn message

### ✅ Enhanced Word Count Restrictions
- **40-Word Limit for "Slipped By" Emails**: Emails 2 and 4 are now restricted to maximum 40 words
- **Visual Warnings**: Clear indicators when emails exceed the 40-word limit
- **Real-time Word Counting**: Live word count display for all emails in cadence
- **Optimized Prompts**: AI prompts specifically tuned to generate concise follow-up messages

## 🚀 Core Features

### Single Email Mode
- Generate personalized outreach emails with subject lines and body content
- Create LinkedIn direct messages optimized for connection requests
- Copy individual components or full email content
- Real-time character counting for LinkedIn messages

### Email Cadence Mode
- Generate complete 5-email outreach sequences PLUS LinkedIn message
- Each email follows a specific strategy:
  1. **Initial Outreach** - First contact introducing yourself and identifying pain points
  2. **Just Slipped By** - Gentle follow-up acknowledging they might have missed the first email (≤40 words)
  3. **Relevant Use Case** - Share specific use case or success story relevant to their industry
  4. **Another Slip By** - Second gentle follow-up with a different angle (≤40 words)
  5. **Final Check-in** - Last attempt with clear next step or graceful exit
- **LinkedIn Direct Message** - Complementary message for connection requests
- Download complete cadence as Word (.docx) document
- Copy individual emails or entire cadence including LinkedIn message
- Progressive generation with real-time display

### AI Integration
- Powered by OpenRouter API with multiple model options:
  - LLaMA 3 70B Instruct
  - DeepSeek Coder
  - Mistral 7B Instruct
  - Claude 3 Sonnet
- Easy model switching via dropdown
- Secure API key management through environment variables

### Content Guidelines
- Human, calm, and consultative tone
- 3-4 word human-sounding subject lines (NOT salesy)
- Email bodies under 100 words max (except "slipped by" emails: 40 words max)
- Clear value propositions relevant to company pain points
- Short CTAs in every message
- LinkedIn messages under 300 characters for optimal response rates

## 🛠️ Setup Instructions

### Prerequisites
- Node.js 18+ and pnpm installed
- OpenRouter API key

### Installation

1. **Extract the project files**
   ```bash
   # Extract the provided zip file to your desired location
   cd email-creation-tool-updated
   ```

2. **Install dependencies**
   ```bash
   pnpm install
   ```

3. **Configure environment variables**
   ```bash
   # Copy the example environment file
   cp .env.example .env
   
   # Edit .env and add your OpenRouter API key
   VITE_OPENROUTER_API_KEY=your-openrouter-api-key-here
   ```

4. **Start the development server**
   ```bash
   pnpm run dev
   ```

5. **Open in browser**
   - Navigate to `http://localhost:5173`
   - The application will be ready to use!

## 📝 Usage Guide

### For Single Emails:
1. Select "Single Email" mode
2. Paste your research data about the target company
3. Enter prospect name and job title
4. Optionally add LinkedIn profile URL
5. Click "Generate Email & LinkedIn Message"
6. Copy individual components or the full email

### For Email Cadences:
1. Select "Full Cadence (5 Emails)" mode
2. Fill in the same prospect information
3. Click "Generate Email Cadence"
4. Watch as the LinkedIn message and each email are generated progressively
5. Use "Copy All" to copy the entire cadence including LinkedIn message
6. Use "Download .docx" to save as Word document

### Model Selection:
- Use the dropdown to switch between AI models
- Different models may produce varying writing styles
- LLaMA 3 70B Instruct is recommended for best results

## 🔧 Technical Details

### Built With
- **React 19** - Frontend framework
- **Vite** - Build tool and development server
- **Tailwind CSS** - Styling framework
- **shadcn/ui** - UI component library
- **Lucide React** - Icon library
- **docx** - Word document generation
- **file-saver** - File download functionality

### API Integration
- **OpenRouter API** - AI model access
- Supports multiple open-source LLMs
- Secure environment variable configuration
- Error handling and user feedback

### File Structure
```
email-creation-tool-updated/
├── public/                 # Static assets
├── src/
│   ├── components/ui/      # shadcn/ui components
│   ├── App.jsx            # Main application component
│   ├── App.css            # Application styles
│   ├── main.jsx           # Application entry point
│   └── index.css          # Global styles
├── .env.example           # Environment variable template
├── package.json           # Dependencies and scripts
├── vite.config.js         # Vite configuration
└── README.md              # This file
```

## 🚀 Deployment

### Vercel (Recommended)
1. Push your code to a GitHub repository
2. Connect your GitHub account to Vercel
3. Import the repository
4. **Important**: Set Framework to "Vite" (not Create React App)
5. **Important**: Set Output Directory to "dist" (not build)
6. Add environment variable: `VITE_OPENROUTER_API_KEY`
7. Deploy!

### Other Platforms
The application can be deployed to any static hosting service:
- Netlify
- Render
- AWS S3 + CloudFront
- GitHub Pages

**Important**: Always set the `VITE_OPENROUTER_API_KEY` environment variable in your deployment platform.

## 🔒 Security Notes

- API keys are handled securely through environment variables
- The `VITE_` prefix exposes the variable to the browser (required for Vite)
- Never commit your `.env` file to version control
- Use the provided `.env.example` as a template

## 📋 Requirements Met

✅ **LinkedIn message in Full Cadence** - LinkedIn Direct Message now appears at the top of cadence output
✅ **40-word limit for "slipped by" emails** - Emails 2 and 4 restricted to maximum 40 words with visual warnings
✅ **Complete outbound email cadence generation** - 5-email sequence with strategic progression
✅ **UI toggle between modes** - Clean switch between single email and full cadence
✅ **Human, consultative tone** - All emails follow specified style guidelines
✅ **Short subject lines** - 3-4 words, human-sounding, not salesy
✅ **Under 100 words per email** - Concise, focused messaging (40 words for follow-ups)
✅ **Clear value propositions** - Relevant to company pain points
✅ **Word document download** - Complete cadence as .docx file including LinkedIn message
✅ **Copy functionality** - Individual emails, LinkedIn message, and full cadence
✅ **OpenRouter integration** - Multiple AI model support
✅ **Environment variable security** - Secure API key management

## 🆘 Troubleshooting

### Common Issues

**"Please set your OPENROUTER_API_KEY" error:**
- Ensure your `.env` file exists and contains the correct API key
- Verify the variable name is exactly `VITE_OPENROUTER_API_KEY`
- Restart the development server after adding environment variables

**Generation fails or returns errors:**
- Check your OpenRouter API key is valid and has sufficient credits
- Try switching to a different AI model
- Ensure your internet connection is stable

**Deployment issues:**
- Verify environment variables are set in your deployment platform
- Ensure the variable name includes the `VITE_` prefix
- Set Framework to "Vite" and Output Directory to "dist" in Vercel
- Check deployment logs for specific error messages

**"Slipped by" emails exceed 40 words:**
- The system will show visual warnings when this happens
- Try regenerating the cadence or switching to a different AI model
- The AI is prompted to stay under 40 words but may occasionally exceed this limit

## 📞 Support

For issues or questions:
1. Check the troubleshooting section above
2. Verify your environment variables are correctly configured
3. Test with different AI models if generation fails
4. Ensure your OpenRouter API key has sufficient credits

---

**Happy emailing!** 🚀📧

## 🔄 Latest Updates

**Version 2.0** - Enhanced Cadence Features
- Added LinkedIn Direct Message to Full Cadence mode
- Implemented 40-word limit for "slipped by" emails (Emails 2 & 4)
- Added visual warnings for word count violations
- Enhanced Word document export to include LinkedIn message
- Improved copy functionality for complete cadence including LinkedIn message
- Updated AI prompts for better adherence to word limits

