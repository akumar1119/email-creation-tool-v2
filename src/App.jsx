import React, { useState } from 'react';
import { Mail, User, Building2, Target, Copy, RefreshCw, Send, Linkedin, FileText, Download, ToggleLeft, ToggleRight, List } from 'lucide-react';
import { Button } from '@/components/ui/button.jsx';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card.jsx';
import { Badge } from '@/components/ui/badge.jsx';
import { Separator } from '@/components/ui/separator.jsx';
import { Document, Packer, Paragraph, TextRun, HeadingLevel } from 'docx';
import { saveAs } from 'file-saver';
// Import the new PromptBuilderAgent component
import PromptBuilderAgent from './components/PromptBuilderAgent';
import './App.css';

const EmailCreationTool = () => {
  const [researchData, setResearchData] = useState('');
  const [linkedinProfile, setLinkedinProfile] = useState('');
  const [prospectName, setProspectName] = useState('');
  const [prospectTitle, setProspectTitle] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [isCadenceMode, setIsCadenceMode] = useState(false);
  
  // Add state for persona information
  const [personaInfo, setPersonaInfo] = useState({
    role: "Business Development Representative",
    company: "OpenText Business Network",
    product: "EDI and supply chain solutions",
    targetAudience: "C-level executives, VP & Director of IT at mid-market companies",
    valueProp: "Helping companies streamline their EDI processes and supply chain operations"
  });
  
  // Single email mode state
  const [emailData, setEmailData] = useState({
    subject: '',
    body: ''
  });
  const [linkedinMessage, setLinkedinMessage] = useState('');
  
  // Cadence mode state
  const [cadenceEmails, setCadenceEmails] = useState([]);
  const [cadenceLinkedinMessage, setCadenceLinkedinMessage] = useState('');
  
  // Updated model selector with the required models
  const [selectedModel, setSelectedModel] = useState('zhipu-ai/glm-4-5');
  
  // Updated available models for the dropdown
  const availableModels = [
    { value: 'zhipu-ai/glm-4-5', label: 'Z.ai GLM-4.5' },
    { value: 'deepseek-ai/deepseek-v2', label: 'DeepSeek-V2' },
    { value: 'deepseek-ai/deepseek-v3', label: 'DeepSeek-V3' },
    { value: 'meta-llama/llama-3-70b-instruct', label: 'LLaMA 3 70B' },
    { value: 'qwen/qwen3-72b', label: 'Qwen3 72B' },
    { value: 'mistralai/mistral-7b-instruct', label: 'Mistral 7B Instruct' }
  ];
  
  // Email cadence templates
  const cadenceTemplates = [
    {
      id: 1,
      title: "Initial Outreach",
      description: "First contact email introducing yourself and identifying pain points"
    },
    {
      id: 2,
      title: "Just Slipped By",
      description: "Gentle follow-up acknowledging they might have missed the first email (under 40 words)"
    },
    {
      id: 3,
      title: "Relevant Use Case",
      description: "Share a specific use case or success story relevant to their industry"
    },
    {
      id: 4,
      title: "Another Slip By",
      description: "Second gentle follow-up with a different angle (under 40 words)"
    },
    id: 5,
      title: "Final Check-in",
      description: "Last attempt with a clear next step or graceful exit"
    }
  ];
  
  // Helper function to make OpenRouter API calls
  const callOpenRouter = async (prompt, maxTokens = 1000) => {
    const apiKey = import.meta.env.VITE_OPENROUTER_API_KEY;
    
    if (!apiKey || apiKey === 'your-api-key-here') {
      throw new Error('Please set your OPENROUTER_API_KEY in the .env file');
    }
    
    const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: selectedModel,
        messages: [
          { role: "user", content: prompt }
        ],
        max_tokens: maxTokens,
      })
    });
    
    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(`API request failed: ${response.status} ${response.statusText}. ${errorData.error?.message || ''}`);
    }
    
    const data = await response.json();
    const text = data.choices?.[0]?.message?.content || '';
    
    if (!text) {
      throw new Error('No content received from API');
    }
    
    return text;
  };
  
  // Generate single email (existing functionality)
  const generateEmail = async () => {
    if (!researchData.trim() || !prospectName.trim()) return;
    
    setIsGenerating(true);
    try {
      const emailPrompt = `As a Business Development Rep at OpenText Business Network, create a personalized outreach email using the following information:
**RESEARCH DATA:**
${researchData}
**PROSPECT DETAILS:**
Name: ${prospectName}
Title: ${prospectTitle}
LinkedIn Profile: ${linkedinProfile}
**PERSONA CONTEXT:**
Role: ${personaInfo.role}
Company: ${personaInfo.company}
Product: ${personaInfo.product}
Target Audience: ${personaInfo.targetAudience}
Value Proposition: ${personaInfo.valueProp}
**EMAIL REQUIREMENTS:**
- Write as an Account Development Executive at OpenText Business Network
- Target: C-level executives, VP & Director of IT at mid-market companies (under $1B revenue)
- Focus: Pain point identification and solution positioning (NOT product advertising)
- Style: Human, calm, and consultative tone
- Start with my name and an intro line
- Subject line: 3-4 words, human-sounding, NOT salesy
- Email body: under 100 words max
- Short CTA in the message
- Clear, natural value prop or context (relevant to company or pain point)
**OUTPUT FORMAT:**
Subject: [3-4 word human-sounding subject line]
Body: [Personalized email body under 100 words, starting with name and intro, mentioning specific company details from research, identifying a relevant EDI/supply chain pain point, mentioning we have solutions that can help with similar challenges, ending with short CTA]
Make the email consultative, not sales-focused. Position yourself as someone who understands their challenges and has experience helping similar companies.`;
      
      const linkedinPrompt = `As a Business Development Rep at OpenText Business Network, create a personalized LinkedIn direct message using the following information:
**RESEARCH DATA:**
${researchData}
**PROSPECT DETAILS:**
Name: ${prospectName}
Title: ${prospectTitle}
LinkedIn Profile: ${linkedinProfile}
**PERSONA CONTEXT:**
Role: ${personaInfo.role}
Company: ${personaInfo.company}
Product: ${personaInfo.product}
Target Audience: ${personaInfo.targetAudience}
Value Proposition: ${personaInfo.valueProp}
**LINKEDIN MESSAGE REQUIREMENTS:**
- Write as an Account Development Executive at OpenText Business Network
- Target: C-level executives, VP & Director of IT at mid-market companies (under $1B revenue)
- Style: Human, calm, and consultative tone
- LinkedIn character limit: Keep under 300 characters for higher response rates
- Short CTA in the message
- No formal subject line needed (it's a direct message)
**OUTPUT FORMAT:**
[Personalized LinkedIn message under 300 characters, mentioning specific company details from research, addressing a relevant EDI/supply chain pain point in a casual way, ending with short CTA]
Make the message feel like a genuine connection request, not a sales pitch. Focus on being helpful and relevant to their specific business challenges.`;
      
      // Generate email and LinkedIn message in parallel
      const [emailContent, linkedinContent] = await Promise.all([
        callOpenRouter(emailPrompt, 1000),
        callOpenRouter(linkedinPrompt, 500)
      ]);
      
      // Parse email response
      const subjectMatch = emailContent.match(/Subject:\s*(.+)/);
      const bodyMatch = emailContent.match(/Body:\s*([\s\S]+)/);
      
      const subject = subjectMatch ? subjectMatch[1].trim() : 'Generated Subject';
      const body = bodyMatch ? bodyMatch[1].trim() : emailContent.replace(/Subject:.*\n\n?/, '').trim();
      
      setEmailData({
        subject: subject,
        body: body
      });
      
      // Set LinkedIn message (clean up any formatting)
      const cleanLinkedinMessage = linkedinContent.replace(/^\[.*?\]/, '').trim();
      setLinkedinMessage(cleanLinkedinMessage);
    } catch (error) {
      console.error("Error generating content:", error);
      setEmailData({
        subject: 'Error generating subject',
        body: `Error generating email: ${error.message}. Please check your API key and try again.`
      });
      setLinkedinMessage(`Error generating LinkedIn message: ${error.message}. Please try again.`);
    } finally {
      setIsGenerating(false);
    }
  };
  
  // Generate email cadence
  const generateCadence = async () => {
    if (!researchData.trim() || !prospectName.trim()) return;
    
    setIsGenerating(true);
    setCadenceEmails([]);
    setCadenceLinkedinMessage('');
    
    try {
      const cadencePrompts = [
        // Email 1: Initial outreach
        `As a Business Development Rep at OpenText Business Network, create the FIRST email in an outbound cadence sequence using the following information:
**RESEARCH DATA:**
${researchData}
**PROSPECT DETAILS:**
Name: ${prospectName}
Title: ${prospectTitle}
LinkedIn Profile: ${linkedinProfile}
**PERSONA CONTEXT:**
Role: ${personaInfo.role}
Company: ${personaInfo.company}
Product: ${personaInfo.product}
Target Audience: ${personaInfo.targetAudience}
Value Proposition: ${personaInfo.valueProp}
**EMAIL 1 REQUIREMENTS (Initial Outreach):**
- Write as an Account Development Executive at OpenText Business Network
- Target: C-level executives, VP & Director of IT at mid-market companies (under $1B revenue)
- Style: Human, calm, and consultative tone
- Start with my name and an intro line
- Subject line: 3-4 words, human-sounding, NOT salesy
- Email body: under 100 words max
- Short CTA in the message
- Clear, natural value prop or context (relevant to company or pain point)
- Focus: Pain point identification and solution positioning (NOT product advertising)
**OUTPUT FORMAT:**
Subject: [3-4 word human-sounding subject line]
Body: [Personalized email body under 100 words, starting with name and intro, mentioning specific company details from research, identifying a relevant EDI/supply chain pain point, mentioning we have solutions that can help with similar challenges, ending with short CTA]
Make the email consultative, not sales-focused. This is the first touchpoint, so focus on establishing credibility and relevance.`,
        
        // Email 2: Just slipped by you (RESTRICTED TO 40 WORDS)
        `As a Business Development Rep at OpenText Business Network, create the SECOND email in an outbound cadence sequence (follow-up to initial outreach):
**RESEARCH DATA:**
${researchData}
**PROSPECT DETAILS:**
Name: ${prospectName}
Title: ${prospectTitle}
**PERSONA CONTEXT:**
Role: ${personaInfo.role}
Company: ${personaInfo.company}
Product: ${personaInfo.product}
Target Audience: ${personaInfo.targetAudience}
Value Proposition: ${personaInfo.valueProp}
**EMAIL 2 REQUIREMENTS ("Just Slipped By" Follow-up - MAXIMUM 40 WORDS):**
- Write as an Account Development Executive at OpenText Business Network
- Style: Human, calm, and consultative tone
- Start with my name and an intro line
- Subject line: 3-4 words, human-sounding, NOT salesy
- Email body: MAXIMUM 40 words (this is critical - count every word)
- Short CTA in the message
- Acknowledge that your previous email might have slipped by them
- Briefly re-mention the pain point or challenge you identified
- Different angle from the first email but same core value proposition
**OUTPUT FORMAT:**
Subject: [3-4 word human-sounding subject line]
Body: [Personalized email body MAXIMUM 40 words, starting with name and intro, acknowledging the previous email might have been missed, briefly re-stating the relevant pain point, ending with short CTA]
CRITICAL: The body must be 40 words or fewer. Keep it brief and non-pushy. The tone should be understanding and helpful.`,
        
        // Email 3: Relevant use case
        `As a Business Development Rep at OpenText Business Network, create the THIRD email in an outbound cadence sequence (use case follow-up):
**RESEARCH DATA:**
${researchData}
**PROSPECT DETAILS:**
Name: ${prospectName}
Title: ${prospectTitle}
**PERSONA CONTEXT:**
Role: ${personaInfo.role}
Company: ${personaInfo.company}
Product: ${personaInfo.product}
Target Audience: ${personaInfo.targetAudience}
Value Proposition: ${personaInfo.valueProp}
**EMAIL 3 REQUIREMENTS (Relevant Use Case):**
- Write as an Account Development Executive at OpenText Business Network
- Style: Human, calm, and consultative tone
- Start with my name and an intro line
- Subject line: 3-4 words, human-sounding, NOT salesy
- Email body: under 100 words max
- Short CTA in the message
- Share a relevant use case or success story from a similar company/industry
- Connect it to their specific challenges identified in research
- Focus on outcomes and benefits, not product features
**OUTPUT FORMAT:**
Subject: [3-4 word human-sounding subject line]
Body: [Personalized email body under 100 words, starting with name and intro, sharing a relevant use case or success story, connecting it to their specific situation, ending with short CTA]
Make the use case feel relevant and credible. Focus on business outcomes that would matter to their role.`,
        
        // Email 4: Another slip by (RESTRICTED TO 40 WORDS)
        `As a Business Development Rep at OpenText Business Network, create the FOURTH email in an outbound cadence sequence (second "slipped by" follow-up):
**RESEARCH DATA:**
${researchData}
**PROSPECT DETAILS:**
Name: ${prospectName}
Title: ${prospectTitle}
**PERSONA CONTEXT:**
Role: ${personaInfo.role}
Company: ${personaInfo.company}
Product: ${personaInfo.product}
Target Audience: ${personaInfo.targetAudience}
Value Proposition: ${personaInfo.valueProp}
**EMAIL 4 REQUIREMENTS (Another "Slipped By" Message - MAXIMUM 40 WORDS):**
- Write as an Account Development Executive at OpenText Business Network
- Style: Human, calm, and consultative tone
- Start with my name and an intro line
- Subject line: 3-4 words, human-sounding, NOT salesy
- Email body: MAXIMUM 40 words (this is critical - count every word)
- Short CTA in the message
- Different approach from Email 2 but similar "slipped by" acknowledgment
- Maybe reference a different pain point or angle
- Still consultative and helpful, not pushy
**OUTPUT FORMAT:**
Subject: [3-4 word human-sounding subject line]
Body: [Personalized email body MAXIMUM 40 words, starting with name and intro, acknowledging emails might have been missed, offering a different perspective or angle on their challenges, ending with short CTA]
CRITICAL: The body must be 40 words or fewer. Keep it fresh and different from the second email while maintaining the same understanding tone.`,
        
        // Email 5: Final check-in
        `As a Business Development Rep at OpenText Business Network, create the FIFTH and FINAL email in an outbound cadence sequence:
**RESEARCH DATA:**
${researchData}
**PROSPECT DETAILS:**
Name: ${prospectName}
Title: ${prospectTitle}
**PERSONA CONTEXT:**
Role: ${personaInfo.role}
Company: ${personaInfo.company}
Product: ${personaInfo.product}
Target Audience: ${personaInfo.targetAudience}
Value Proposition: ${personaInfo.valueProp}
**EMAIL 5 REQUIREMENTS (Final Check-in):**
- Write as an Account Development Executive at OpenText Business Network
- Style: Human, calm, and consultative tone
- Start with my name and an intro line
- Subject line: 3-4 words, human-sounding, NOT salesy
- Email body: under 100 words max
- Short CTA in the message
- This is the final attempt - acknowledge this respectfully
- Offer a clear next step or graceful exit
- Leave the door open for future contact
- Professional and understanding tone
**OUTPUT FORMAT:**
Subject: [3-4 word human-sounding subject line]
Body: [Personalized email body under 100 words, starting with name and intro, acknowledging this is the final outreach, offering a clear next step or graceful exit, leaving door open for future, ending with short CTA]
Make it professional and respectful. This should feel like a natural conclusion to the sequence.`
      ];
      
      // LinkedIn message prompt for cadence
      const linkedinCadencePrompt = `As a Business Development Rep at OpenText Business Network, create a personalized LinkedIn direct message to accompany the email cadence using the following information:
**RESEARCH DATA:**
${researchData}
**PROSPECT DETAILS:**
Name: ${prospectName}
Title: ${prospectTitle}
LinkedIn Profile: ${linkedinProfile}
**PERSONA CONTEXT:**
Role: ${personaInfo.role}
Company: ${personaInfo.company}
Product: ${personaInfo.product}
Target Audience: ${personaInfo.targetAudience}
Value Proposition: ${personaInfo.valueProp}
**LINKEDIN MESSAGE REQUIREMENTS (For Email Cadence):**
- Write as an Account Development Executive at OpenText Business Network
- Target: C-level executives, VP & Director of IT at mid-market companies (under $1B revenue)
- Style: Human, calm, and consultative tone
- LinkedIn character limit: Keep under 300 characters for higher response rates
- Short CTA in the message
- This message complements the email cadence sequence
- Focus on connection and relationship building
- No formal subject line needed (it's a direct message)
**OUTPUT FORMAT:**
[Personalized LinkedIn message under 300 characters, mentioning specific company details from research, addressing a relevant EDI/supply chain pain point in a casual way, positioning as a complement to email outreach, ending with short CTA]
Make the message feel like a genuine connection request that complements the email sequence. Focus on being helpful and relevant to their specific business challenges.`;
      
      const generatedEmails = [];
      
      // Generate each email in the cadence
      for (let i = 0; i < cadencePrompts.length; i++) {
        try {
          const emailContent = await callOpenRouter(cadencePrompts[i], 800);
          
          // Parse email response
          const subjectMatch = emailContent.match(/Subject:\s*(.+)/);
          const bodyMatch = emailContent.match(/Body:\s*([\s\S]+)/);
          
          const subject = subjectMatch ? subjectMatch[1].trim() : `Email ${i + 1} Subject`;
          const body = bodyMatch ? bodyMatch[1].trim() : emailContent.replace(/Subject:.*\n\n?/, '').trim();
          
          generatedEmails.push({
            id: i + 1,
            title: cadenceTemplates[i].title,
            description: cadenceTemplates[i].description,
            subject: subject,
            body: body,
            wordCount: body.split(' ').length
          });
          
          // Update state progressively so user can see emails being generated
          setCadenceEmails([...generatedEmails]);
          
        } catch (error) {
          console.error(`Error generating email ${i + 1}:`, error);
          generatedEmails.push({
            id: i + 1,
            title: cadenceTemplates[i].title,
            description: cadenceTemplates[i].description,
            subject: `Error generating subject`,
            body: `Error generating email ${i + 1}: ${error.message}`,
            wordCount: 0
          });
          setCadenceEmails([...generatedEmails]);
        }
      }
      
      // Generate LinkedIn message for cadence
      try {
        const linkedinContent = await callOpenRouter(linkedinCadencePrompt, 500);
        const cleanLinkedinMessage = linkedinContent.replace(/^\[.*?\]/, '').trim();
        setCadenceLinkedinMessage(cleanLinkedinMessage);
      } catch (error) {
        console.error("Error generating LinkedIn message for cadence:", error);
        setCadenceLinkedinMessage(`Error generating LinkedIn message: ${error.message}`);
      }
    } catch (error) {
      console.error("Error generating cadence:", error);
    } finally {
      setIsGenerating(false);
    }
  };
  
  // Download cadence as Word document
  const downloadCadenceAsDocx = async () => {
    if (cadenceEmails.length === 0) return;
    
    try {
      const doc = new Document({
        sections: [{
          properties: {},
          children: [
            new Paragraph({
              text: "Email Outreach Cadence",
              heading: HeadingLevel.TITLE,
            }),
            new Paragraph({
              text: `Prospect: ${prospectName}${prospectTitle ? ` - ${prospectTitle}` : ''}`,
              spacing: { after: 200 },
            }),
            new Paragraph({
              text: `Generated on: ${new Date().toLocaleDateString()}`,
              spacing: { after: 400 },
            }),
            
            // LinkedIn Message Section
            ...(cadenceLinkedinMessage ? [
              new Paragraph({
                text: "LinkedIn Direct Message",
                heading: HeadingLevel.HEADING_1,
                spacing: { before: 400, after: 200 },
              }),
              new Paragraph({
                text: "Use this message as a connection request or direct message to complement your email outreach.",
                italics: true,
                spacing: { after: 200 },
              }),
              new Paragraph({
                text: cadenceLinkedinMessage,
                spacing: { after: 400 },
              }),
              new Paragraph({
                text: "---",
                alignment: "center",
                spacing: { before: 200, after: 400 },
              })
            ] : []),
            
            // Email Cadence Section
            new Paragraph({
              text: "Email Sequence",
              heading: HeadingLevel.HEADING_1,
              spacing: { before: 400, after: 200 },
            }),
            
            ...cadenceEmails.flatMap((email, index) => [
              new Paragraph({
                text: `Email ${email.id}: ${email.title}`,
                heading: HeadingLevel.HEADING_2,
                spacing: { before: 400, after: 200 },
              }),
              new Paragraph({
                text: email.description,
                italics: true,
                spacing: { after: 200 },
              }),
              new Paragraph({
                children: [
                  new TextRun({
                    text: "Subject: ",
                    bold: true,
                  }),
                  new TextRun({
                    text: email.subject,
                  }),
                ],
                spacing: { after: 200 },
              }),
              new Paragraph({
                children: [
                  new TextRun({
                    text: "Body:",
                    bold: true,
                  }),
                ],
                spacing: { after: 100 },
              }),
              new Paragraph({
                text: email.body,
                spacing: { after: 200 },
              }),
              new Paragraph({
                children: [
                  new TextRun({
                    text: `Word Count: ${email.wordCount}`,
                    italics: true,
                    size: 20,
                  }),
                ],
                spacing: { after: 300 },
              }),
              ...(index < cadenceEmails.length - 1 ? [
                new Paragraph({
                  text: "---",
                  alignment: "center",
                  spacing: { before: 200, after: 200 },
                })
              ] : [])
            ])
          ],
        }],
      });
      
      const blob = await Packer.toBlob(doc);
      saveAs(blob, `email-cadence-${prospectName.replace(/\s+/g, '-').toLowerCase()}.docx`);
    } catch (error) {
      console.error("Error generating Word document:", error);
      alert("Error generating Word document. Please try again.");
    }
  };
  
  // Copy functions
  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text).then(() => {
      // Visual feedback could be added here
    }).catch(err => {
      console.error('Failed to copy: ', err);
    });
  };
  
  const copyEmail = (email) => {
    const fullEmail = `Subject: ${email.subject}\n\n${email.body}`;
    copyToClipboard(fullEmail);
  };
  
  const copyAllCadence = () => {
    let fullCadence = '';
    
    // Add LinkedIn message if available
    if (cadenceLinkedinMessage) {
      fullCadence += `LINKEDIN DIRECT MESSAGE:\n\n${cadenceLinkedinMessage}\n\n${'='.repeat(50)}\n\nEMAIL SEQUENCE:\n\n`;
    }
    
    // Add all emails
    fullCadence += cadenceEmails.map((email, index) => 
      `EMAIL ${email.id}: ${email.title.toUpperCase()}\n\nSubject: ${email.subject}\n\nBody:\n${email.body}\n\nWord Count: ${email.wordCount}\n\n${'='.repeat(50)}\n\n`
    ).join('');
    
    copyToClipboard(fullCadence);
  };
  
  const handleResearchPaste = (e) => {
    const pastedText = e.clipboardData.getData('text');
    setResearchData(pastedText);
  };
  
  // Function to handle persona updates
  const updatePersonaInfo = (field, value) => {
    setPersonaInfo(prev => ({
      ...prev,
      [field]: value
    }));
  };
  
  return (
    <div className="max-w-7xl mx-auto p-6 bg-white">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-3">
          <Mail className="text-green-600" />
          OpenText Email Creation Tool
        </h1>
        <p className="text-gray-600 mt-2">Generate compelling outreach emails and cadences for mid-market prospects using research data</p>
        <div className="mt-3 text-sm text-blue-600 bg-blue-50 border border-blue-200 rounded-lg p-3">
          <strong>Approach:</strong> Consultative outreach focusing on pain point identification and solution positioning (not product advertising)
        </div>
        
        {/* Mode Toggle and Model Selector - Side by Side */}
        <div className="mt-6 flex flex-col sm:flex-row items-center justify-between gap-4">
          {/* Mode Toggle */}
          <div className="w-full sm:w-auto">
            <div className="bg-gray-100 rounded-lg p-1 flex items-center">
              <Button
                variant={!isCadenceMode ? "default" : "ghost"}
                size="sm"
                onClick={() => setIsCadenceMode(false)}
                className="flex items-center gap-2"
              >
                <Mail size={16} />
                1:1 Message Mode
              </Button>
              <Button
                variant={isCadenceMode ? "default" : "ghost"}
                size="sm"
                onClick={() => setIsCadenceMode(true)}
                className="flex items-center gap-2"
              >
                <List size={16} />
                Cadence Mode
              </Button>
            </div>
          </div>
          
          {/* Model Selector */}
          <div className="w-full sm:w-auto flex items-center gap-4">
            <label className="text-sm font-medium text-gray-700 whitespace-nowrap">AI Model:</label>
            <select
              value={selectedModel}
              onChange={(e) => setSelectedModel(e.target.value)}
              className="px-3 py-1 border border-gray-300 rounded-md text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            >
              {availableModels.map((model) => (
                <option key={model.value} value={model.value}>
                  {model.label}
                </option>
              ))}
            </select>
            <span className="text-xs text-gray-500 truncate max-w-[120px] sm:max-w-none">
              {availableModels.find(m => m.value === selectedModel)?.label}
            </span>
          </div>
        </div>
      </div>
      
      <div className="grid lg:grid-cols-3 gap-8">
        {/* Input Section */}
        <div className="lg:col-span-2 space-y-6">
          {/* Research Data Input */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <FileText className="text-blue-600" size={20} />
                Account Research Data
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Paste Research Data *
                  </label>
                  <textarea
                    value={researchData}
                    onChange={(e) => setResearchData(e.target.value)}
                    onPaste={handleResearchPaste}
                    className="w-full h-64 px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm font-mono"
                    placeholder="Paste the research material here...&#10;&#10;Include:&#10;• Company overview&#10;• Industry details&#10;• Revenue/headcount&#10;• Current challenges&#10;• Technology stack&#10;• Supply chain/EDI pain points"
                  />
                </div>
              </div>
            </CardContent>
          </Card>
          
          {/* Prospect Details */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <User className="text-green-600" size={20} />
                Prospect Information
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="grid md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Prospect Name *
                    </label>
                    <input
                      type="text"
                      value={prospectName}
                      onChange={(e) => setProspectName(e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-green-500 focus:border-green-500"
                      placeholder="John Smith"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Job Title
                    </label>
                    <input
                      type="text"
                      value={prospectTitle}
                      onChange={(e) => setProspectTitle(e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-green-500 focus:border-green-500"
                      placeholder="VP of IT, CTO, IT Director"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2 flex items-center gap-2">
                    <Linkedin size={16} className="text-blue-600" />
                    LinkedIn Profile URL (Optional)
                  </label>
                  <input
                    type="url"
                    value={linkedinProfile}
                    onChange={(e) => setLinkedinProfile(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-green-500 focus:border-green-500"
                    placeholder="https://www.linkedin.com/in/prospect-name/"
                  />
                </div>
              </div>
            </CardContent>
          </Card>
          
          {/* Generate Button */}
          <div className="flex justify-center">
            <Button
              onClick={isCadenceMode ? generateCadence : generateEmail}
              disabled={isGenerating || !researchData.trim() || !prospectName.trim()}
              size="lg"
              className="bg-gradient-to-r from-green-600 to-blue-600 hover:from-green-700 hover:to-blue-700 text-white px-8 py-4 text-lg font-semibold min-w-64"
            >
              {isGenerating ? (
                <>
                  <RefreshCw size={24} className="animate-spin mr-3" />
                  {isCadenceMode ? 'Generating Cadence...' : 'Generating Content...'}
                </>
              ) : (
                <>
                  <Target size={24} className="mr-3" />
                  {isCadenceMode ? 'Generate Email Cadence' : 'Generate Email & LinkedIn Message'}
                </>
              )}
            </Button>
          </div>
        </div>
        
        {/* Output Section */}
        <div className="space-y-6">
          {!isCadenceMode ? (
            // Single Email Mode Output
            <>
              {/* Email Section */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Mail className="text-yellow-600" size={20} />
                    Generated Email
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  {/* Subject Line */}
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <label className="block text-sm font-medium text-gray-700">Subject Line</label>
                      {emailData.subject && (
                        <Button
                          onClick={() => copyToClipboard(emailData.subject)}
                          size="sm"
                          variant="outline"
                        >
                          <Copy size={12} className="mr-1" />
                          Copy
                        </Button>
                      )}
                    </div>
                    <div className="bg-white border border-yellow-300 rounded-md p-3">
                      {emailData.subject ? (
                        <p className="text-gray-800 font-medium">{emailData.subject}</p>
                      ) : (
                        <p className="text-gray-500 italic">Subject line will appear here...</p>
                      )}
                    </div>
                  </div>
                  
                  {/* Email Body */}
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <label className="block text-sm font-medium text-gray-700">Email Body</label>
                      {emailData.body && (
                        <Button
                          onClick={() => copyToClipboard(emailData.body)}
                          size="sm"
                          variant="outline"
                        >
                          <Copy size={12} className="mr-1" />
                          Copy
                        </Button>
                      )}
                    </div>
                    <div className="bg-white border border-yellow-300 rounded-md p-4 min-h-32">
                      {emailData.body ? (
                        <pre className="whitespace-pre-wrap text-gray-800 text-sm leading-relaxed">
                          {emailData.body}
                        </pre>
                      ) : (
                        <p className="text-gray-500 italic">Email body will appear here...</p>
                      )}
                    </div>
                  </div>
                  
                  {/* Email Action Buttons */}
                  {(emailData.subject || emailData.body) && (
                    <div className="flex gap-3">
                      <Button
                        onClick={() => copyToClipboard(`Subject: ${emailData.subject}\n\n${emailData.body}`)}
                        className="flex-1"
                      >
                        <Copy size={18} className="mr-2" />
                        Copy Full Email
                      </Button>
                    </div>
                  )}
                </CardContent>
              </Card>
              
              {/* LinkedIn Message Section */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Linkedin className="text-blue-600" size={20} />
                    LinkedIn Direct Message
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <label className="block text-sm font-medium text-gray-700">Message Content</label>
                      {linkedinMessage && (
                        <div className="flex items-center gap-2">
                          <span className="text-xs text-gray-500">
                            {linkedinMessage.length}/300 chars
                          </span>
                          <Button
                            onClick={() => copyToClipboard(linkedinMessage)}
                            size="sm"
                            variant="outline"
                          >
                            <Copy size={12} className="mr-1" />
                            Copy
                          </Button>
                        </div>
                      )}
                    </div>
                    <div className="bg-white border border-blue-300 rounded-md p-4 min-h-24">
                      {linkedinMessage ? (
                        <pre className="whitespace-pre-wrap text-gray-800 text-sm leading-relaxed">
                          {linkedinMessage}
                        </pre>
                      ) : (
                        <p className="text-gray-500 italic">LinkedIn message will appear here...</p>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            </>
          ) : (
            // Cadence Mode Output
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <List className="text-purple-600" size={20} />
                    Email Cadence
                  </div>
                  {(cadenceEmails.length > 0 || cadenceLinkedinMessage) && (
                    <div className="flex gap-2">
                      <Button
                        onClick={copyAllCadence}
                        size="sm"
                        variant="outline"
                      >
                        <Copy size={16} className="mr-1" />
                        Copy All
                      </Button>
                      <Button
                        onClick={downloadCadenceAsDocx}
                        size="sm"
                        variant="outline"
                      >
                        <Download size={16} className="mr-1" />
                        Download .docx
                      </Button>
                    </div>
                  )}
                </CardTitle>
              </CardHeader>
              <CardContent>
                {cadenceEmails.length === 0 && !cadenceLinkedinMessage ? (
                  <div className="text-center py-8">
                    <p className="text-gray-500 italic">Email cadence will appear here...</p>
                    <p className="text-sm text-gray-400 mt-2">Generate a 5-email sequence plus LinkedIn message for your outreach campaign</p>
                  </div>
                ) : (
                  <div className="space-y-6">
                    {/* LinkedIn Message Section */}
                    {cadenceLinkedinMessage && (
                      <div className="border rounded-lg p-4 bg-blue-50">
                        <div className="flex items-center justify-between mb-2">
                          <div className="flex items-center gap-2">
                            <Linkedin className="text-blue-600" size={16} />
                            <h4 className="font-semibold text-sm">LinkedIn Direct Message</h4>
                          </div>
                          <Button
                            onClick={() => copyToClipboard(cadenceLinkedinMessage)}
                            size="sm"
                            variant="ghost"
                          >
                            <Copy size={12} />
                          </Button>
                        </div>
                        <p className="text-xs text-gray-600 mb-3">Use as connection request or direct message to complement email outreach</p>
                        
                        <div className="space-y-2">
                          <div>
                            <span className="text-xs font-medium text-gray-700">Message:</span>
                            <pre className="text-sm text-gray-800 whitespace-pre-wrap leading-relaxed mt-1 bg-white p-3 rounded border">
                              {cadenceLinkedinMessage}
                            </pre>
                          </div>
                          <div className="flex justify-between items-center pt-2">
                            <span className="text-xs text-gray-500">
                              {cadenceLinkedinMessage.length}/300 chars
                            </span>
                          </div>
                        </div>
                      </div>
                    )}
                    
                    {/* Email Sequence */}
                    {cadenceEmails.length > 0 && (
                      <div className="space-y-4">
                        <Separator />
                        <h4 className="font-semibold text-sm text-gray-700">Email Sequence</h4>
                        {cadenceEmails.map((email, index) => (
                          <div key={email.id} className="border rounded-lg p-4 bg-gray-50">
                            <div className="flex items-center justify-between mb-2">
                              <div className="flex items-center gap-2">
                                <Badge variant="outline">Email {email.id}</Badge>
                                <h4 className="font-semibold text-sm">{email.title}</h4>
                                {(email.id === 2 || email.id === 4) && (
                                  <Badge variant="secondary" className="text-xs">
                                    ≤40 words
                                  </Badge>
                                )}
                              </div>
                              <Button
                                onClick={() => copyEmail(email)}
                                size="sm"
                                variant="ghost"
                              >
                                <Copy size={12} />
                              </Button>
                            </div>
                            <p className="text-xs text-gray-600 mb-3">{email.description}</p>
                            
                            <div className="space-y-2">
                              <div>
                                <span className="text-xs font-medium text-gray-700">Subject:</span>
                                <p className="text-sm font-medium">{email.subject}</p>
                              </div>
                              <div>
                                <span className="text-xs font-medium text-gray-700">Body:</span>
                                <pre className="text-sm text-gray-800 whitespace-pre-wrap leading-relaxed mt-1">
                                  {email.body}
                                </pre>
                              </div>
                              <div className="flex justify-between items-center pt-2">
                                <span className="text-xs text-gray-500">
                                  {email.wordCount} words
                                  {(email.id === 2 || email.id === 4) && email.wordCount > 40 && (
                                    <span className="text-red-500 ml-2">⚠️ Exceeds 40 word limit</span>
                                  )}
                                </span>
                              </div>
                            </div>
                            
                            {index < cadenceEmails.length - 1 && (
                              <Separator className="mt-4" />
                            )}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </CardContent>
            </Card>
          )}
        </div>
      </div>
      
      {/* Prompt Builder Agent Section */}
      <div className="mt-12">
        <PromptBuilderAgent 
          companyContext={researchData}
          personaInfo={JSON.stringify(personaInfo)}
          onPromptGenerated={(prompt) => {
            console.log("Generated prompt:", prompt);
            // You can save this prompt in state if you want to use it later
          }}
        />
      </div>
    </div>
  );
};

export default EmailCreationTool;