import { useState, useRef, useEffect } from 'react';
import './Chatbot.css';

const Chatbot = () => {
    const [showChatbot, setShowChatbot] = useState(false);
    const [messages, setMessages] = useState([
        { role: 'bot', text: 'Xin chào 👋\nTôi có thể giúp gì cho bạn hôm nay?' }
    ]);
    const [inputMessage, setInputMessage] = useState('');
    const [isThinking, setIsThinking] = useState(false);
    const [fileData, setFileData] = useState({ data: null, mime_type: null });
    const [previewImage, setPreviewImage] = useState(null);
    
    // Refs
    const chatBodyRef = useRef(null);
    const fileInputRef = useRef(null);

    // API Configuration
    // Lưu ý: Tốt nhất nên để API Key trong file .env để bảo mật
    const API_KEY = "AIzaSyBsLE03LxGU4qIMnZKDQQJWjODlninCfAo"; 
    const API_URL = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${API_KEY}`;

    // Tự động cuộn xuống cuối khi có tin nhắn mới
    useEffect(() => {
        if (chatBodyRef.current) {
            chatBodyRef.current.scrollTop = chatBodyRef.current.scrollHeight;
        }
    }, [messages, isThinking, showChatbot]);

    // Xử lý đóng/mở chatbot (thêm class vào body để CSS xử lý hiệu ứng xoay nút)
    useEffect(() => {
        if (showChatbot) {
            document.body.classList.add('show-chatbot');
        } else {
            document.body.classList.remove('show-chatbot');
        }
    }, [showChatbot]);

    const handleFileChange = (e) => {
        const file = e.target.files[0];
        if (!file) return;

        const reader = new FileReader();
        reader.onload = (e) => {
            setPreviewImage(e.target.result);
            const base64String = e.target.result.split(",")[1];
            setFileData({
                data: base64String,
                mime_type: file.type
            });
        };
        reader.readAsDataURL(file);
    };

    const cancelFile = () => {
        setFileData({ data: null, mime_type: null });
        setPreviewImage(null);
        if (fileInputRef.current) fileInputRef.current.value = "";
    };

    const generateBotResponse = async (history) => {
        const requestOptions = {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ contents: history })
        };

        try {
            const response = await fetch(API_URL, requestOptions);
            const data = await response.json();
            if (!response.ok) throw new Error(data.error?.message || "Something went wrong");

            const apiResponseText = data.candidates[0].content.parts[0].text.replace(/\*\*(.*?)\*\*/g, "$1").trim();
            
            setMessages(prev => [...prev, { role: 'bot', text: apiResponseText }]);
        } catch (error) {
            setMessages(prev => [...prev, { role: 'bot', text: error.message, isError: true }]);
        } finally {
            setIsThinking(false);
        }
    };

    const handleSendMessage = (e) => {
        e.preventDefault();
        const text = inputMessage.trim();
        if (!text && !fileData.data) return;

        // Add user message
        const newUserMessage = { 
            role: 'user', 
            text: text, 
            attachment: previewImage 
        };
        
        // Prepare API history
        const apiHistory = messages.map(msg => ({
            role: msg.role === 'bot' ? 'model' : 'user',
            parts: [{ text: msg.text }]
        }));

        // Add current message to history for API
        const currentMsgParts = [{ text: text }];
        if (fileData.data) {
            currentMsgParts.push({ inline_data: fileData });
        }
        apiHistory.push({ role: "user", parts: currentMsgParts });

        // Update UI state
        setMessages(prev => [...prev, newUserMessage]);
        setInputMessage('');
        setFileData({ data: null, mime_type: null });
        setPreviewImage(null);
        setIsThinking(true);

        // Call API
        generateBotResponse(apiHistory);
    };

    return (
        <div className="chatbot-container">
            {/* Nút Toggle mở Chatbot */}
            <button id="chatbot-toggler" onClick={() => setShowChatbot(!showChatbot)}>
                <span className="material-symbols-rounded">mode_comment</span>
                <span className="material-symbols-rounded">close</span>
            </button>

            <div className="chatbot-popup">
                {/* Header */}
                <div className="chat-header">
                    <div className="header-info">
                        <svg className="chatbot-logo" xmlns="http://www.w3.org/2000/svg" width="50" height="50" viewBox="0 0 1024 1024">
                            <path d="M738.3 287.6H285.7c-59 0-106.8 47.8-106.8 106.8v303.1c0 59 47.8 106.8 106.8 106.8h81.5v111.1c0 .7.8 1.1 1.4.7l166.9-110.6 41.8-.8h117.4l43.6-.4c59 0 106.8-47.8 106.8-106.8V394.5c0-59-47.8-106.9-106.8-106.9zM351.7 448.2c0-29.5 23.9-53.5 53.5-53.5s53.5 23.9 53.5 53.5-23.9 53.5-53.5 53.5-53.5-23.9-53.5-53.5zm157.9 267.1c-67.8 0-123.8-47.5-132.3-109h264.6c-8.6 61.5-64.5 109-132.3 109zm110-213.7c-29.5 0-53.5-23.9-53.5-53.5s23.9-53.5 53.5-53.5 53.5 23.9 53.5 53.5-23.9 53.5-53.5 53.5zM867.2 644.5V453.1h26.5c19.4 0 35.1 15.7 35.1 35.1v121.1c0 19.4-15.7 35.1-35.1 35.1h-26.5zM95.2 609.4V488.2c0-19.4 15.7-35.1 35.1-35.1h26.5v191.3h-26.5c-19.4 0-35.1-15.7-35.1-35.1zM561.5 149.6c0 23.4-15.6 43.3-36.9 49.7v44.9h-30v-44.9c-21.4-6.5-36.9-26.3-36.9-49.7 0-28.6 23.3-51.9 51.9-51.9s51.9 23.3 51.9 51.9z" />
                        </svg>
                        <h2 className="logo-text">Chatbot</h2>
                    </div>
                    <button id="close-chatbot" onClick={() => setShowChatbot(false)} className="material-symbols-rounded">keyboard_arrow_down</button>
                </div>

                {/* Body - Nội dung chat */}
                <div className="chat-body" ref={chatBodyRef}>
                    {messages.map((msg, index) => (
                        <div key={index} className={`message ${msg.role === 'bot' ? 'bot-message' : 'user-message'}`}>
                            {msg.role === 'bot' && (
                                <svg className="bot-avatar" xmlns="http://www.w3.org/2000/svg" width="50" height="50" viewBox="0 0 1024 1024">
                                    <path d="M738.3 287.6H285.7c-59 0-106.8 47.8-106.8 106.8v303.1c0 59 47.8 106.8 106.8 106.8h81.5v111.1c0 .7.8 1.1 1.4.7l166.9-110.6 41.8-.8h117.4l43.6-.4c59 0 106.8-47.8 106.8-106.8V394.5c0-59-47.8-106.9-106.8-106.9zM351.7 448.2c0-29.5 23.9-53.5 53.5-53.5s53.5 23.9 53.5 53.5-23.9 53.5-53.5 53.5-53.5-23.9-53.5-53.5zm157.9 267.1c-67.8 0-123.8-47.5-132.3-109h264.6c-8.6 61.5-64.5 109-132.3 109zm110-213.7c-29.5 0-53.5-23.9-53.5-53.5s23.9-53.5 53.5-53.5 53.5 23.9 53.5 53.5-23.9 53.5-53.5 53.5zM867.2 644.5V453.1h26.5c19.4 0 35.1 15.7 35.1 35.1v121.1c0 19.4-15.7 35.1-35.1 35.1h-26.5zM95.2 609.4V488.2c0-19.4 15.7-35.1 35.1-35.1h26.5v191.3h-26.5c-19.4 0-35.1-15.7-35.1-35.1zM561.5 149.6c0 23.4-15.6 43.3-36.9 49.7v44.9h-30v-44.9c-21.4-6.5-36.9-26.3-36.9-49.7 0-28.6 23.3-51.9 51.9-51.9s51.9 23.3 51.9 51.9z" />
                                </svg>
                            )}
                            <div className="message-content-wrapper">
                                {msg.attachment && <img src={msg.attachment} className="attachment" alt="User upload" />}
                                <div className="message-text" style={{color: msg.isError ? 'red' : 'inherit'}}>
                                    {msg.text}
                                </div>
                            </div>
                        </div>
                    ))}

                    {isThinking && (
                        <div className="message bot-message thinking">
                             <svg className="bot-avatar" xmlns="http://www.w3.org/2000/svg" width="50" height="50" viewBox="0 0 1024 1024">
                                <path d="M738.3 287.6H285.7c-59 0-106.8 47.8-106.8 106.8v303.1c0 59 47.8 106.8 106.8 106.8h81.5v111.1c0 .7.8 1.1 1.4.7l166.9-110.6 41.8-.8h117.4l43.6-.4c59 0 106.8-47.8 106.8-106.8V394.5c0-59-47.8-106.9-106.8-106.9zM351.7 448.2c0-29.5 23.9-53.5 53.5-53.5s53.5 23.9 53.5 53.5-23.9 53.5-53.5 53.5-53.5-23.9-53.5-53.5zm157.9 267.1c-67.8 0-123.8-47.5-132.3-109h264.6c-8.6 61.5-64.5 109-132.3 109zm110-213.7c-29.5 0-53.5-23.9-53.5-53.5s23.9-53.5 53.5-53.5 53.5 23.9 53.5 53.5-23.9 53.5-53.5 53.5zM867.2 644.5V453.1h26.5c19.4 0 35.1 15.7 35.1 35.1v121.1c0 19.4-15.7 35.1-35.1 35.1h-26.5zM95.2 609.4V488.2c0-19.4 15.7-35.1 35.1-35.1h26.5v191.3h-26.5c-19.4 0-35.1-15.7-35.1-35.1zM561.5 149.6c0 23.4-15.6 43.3-36.9 49.7v44.9h-30v-44.9c-21.4-6.5-36.9-26.3-36.9-49.7 0-28.6 23.3-51.9 51.9-51.9s51.9 23.3 51.9 51.9z" />
                            </svg>
                            <div className="message-text">
                                <div className="thinking-indicator">
                                    <div className="dot"></div>
                                    <div className="dot"></div>
                                    <div className="dot"></div>
                                </div>
                            </div>
                        </div>
                    )}
                </div>

                {/* Footer - Ô nhập liệu */}
                <div className="chat-footer">
                    <form className="chat-form" onSubmit={handleSendMessage}>
                        <textarea 
                            value={inputMessage}
                            onChange={(e) => setInputMessage(e.target.value)}
                            onKeyDown={(e) => {
                                if (e.key === "Enter" && !e.shiftKey && window.innerWidth > 768) {
                                    handleSendMessage(e);
                                }
                            }}
                            placeholder="Message..." 
                            className="message-input" 
                            required={!previewImage}
                        ></textarea>
                        
                        <div className="chat-controls">
                            {/* Nút Emoji (Đã thêm mới) */}
                            <button type="button" id="emoji-picker" className="material-symbols-rounded">sentiment_satisfied</button>

                            <div className={`file-upload-wrapper ${previewImage ? 'file-uploaded' : ''}`}>
                                <input type="file" id="file-input" ref={fileInputRef} accept="image/*" hidden onChange={handleFileChange} />
                                <img src={previewImage || '#'} alt="preview" style={{display: previewImage ? 'block' : 'none'}} />
                                <button type="button" id="file-upload" onClick={() => fileInputRef.current.click()} className="material-symbols-rounded">attach_file</button>
                                <button type="button" id="file-cancel" onClick={cancelFile} className="material-symbols-rounded">close</button>
                            </div>
                            <button type="submit" id="send-message" className="material-symbols-rounded" style={{display: (inputMessage || previewImage) ? 'block' : 'none'}}>arrow_upward</button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
};

export default Chatbot;