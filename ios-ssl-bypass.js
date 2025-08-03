/*
 Universal SSL Pinning Bypass for iOS using Frida
 Works for most apps that use NSURLSession / NSURLConnection / Alamofire etc.
*/

if (ObjC.available) {
    try {
        var NSURLSession = ObjC.classes.NSURLSession;
        var NSURLSessionConfiguration = ObjC.classes.NSURLSessionConfiguration;

        // Bypass NSURLSession delegate
        var delegateClass = ObjC.classes.NSURLSessionDelegate;
        if (delegateClass) {
            Interceptor.attach(delegateClass["URLSession:didReceiveChallenge:completionHandler:"].implementation, {
                onEnter: function (args) {
                    console.log("[+] Bypassing SSL Pinning via NSURLSession");
                    var block = new ObjC.Block(args[3]);
                    block.implementation = function (challenge, credential) {
                        var trust = challenge.serverTrust();
                        var credential = ObjC.classes.NSURLCredential.credentialForTrust_(trust);
                        block.call(null, 0, credential);
                    };
                }
            });
        }

        // Trust all certificates for NSURLConnection
        var NSURLConnectionDelegate = ObjC.classes.NSURLConnectionDelegate;
        if (NSURLConnectionDelegate) {
            Interceptor.attach(NSURLConnectionDelegate["connection:willSendRequestForAuthenticationChallenge:"].implementation, {
                onEnter: function (args) {
                    console.log("[+] Bypassing SSL Pinning via NSURLConnection");
                    var challenge = new ObjC.Object(args[2]);
                    var trust = challenge.protectionSpace().serverTrust();
                    var credential = ObjC.classes.NSURLCredential.credentialForTrust_(trust);
                    challenge.sender().useCredential_forAuthenticationChallenge_(credential, challenge);
                }
            });
        }

        console.log("[+] SSL Pinning Bypass Script Loaded Successfully");
    } catch (err) {
        console.log("[!] Error: " + err.message);
    }
} else {
    console.log("Objective-C Runtime is not available!");
}
