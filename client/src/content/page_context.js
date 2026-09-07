console.log("AEGIS Content script Loaded");

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {

    if(message.type === "EXTRACT_PAGE_CONTEXT"){

        const pageContext = {
            title: document.title,
            url: window.location.href,
            inputs: Array.from(document.querySelectorAll("input")).map(
                (input, index)=> {

                    const rect = input.getBoundingClientRect();

                    return{
                        id: input.is || `input_${index}`,
                        type: input.type,
                        name: input.name || "",
                        placeholder: input.placeholder || "",

                        bbox:{
                            x: rect.x,
                            y:rect.y,
                            width:rect.width,
                            height: rect.height
                        }
                    };
                }
            )
        };

        sendResponse({
            success: true,
            data: pageContext
        });
    }
});