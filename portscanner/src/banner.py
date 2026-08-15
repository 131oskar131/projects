import socket 

http_ports = {80, 8080, 8000, 8888, 443}

def connect_to_target(ip, port):
    try:
        sock = socket.socket(socket.AF_INET, socket.SOCK_STREAM)
        # Maximum waiting time for a connection.
        sock.settimeout(2)
        
        sock.connect((ip, port))

        return sock

    except Exception as e:
        sock.close()
        print(e)
        return None



def passive_banner(ip, port):

    sock = connect_to_target(ip, port)

    if sock is None:
        #returns nothing if socket inst able to connect
        return ""
    
    else:
        #receive the passive banner
        banner = sock.recv(1024)

        banner = banner.decode()

        sock.close()

        return banner


def http_banner(ip, port):
    #the request that will be send to the http server
    request = f"GET / HTTP/1.1\r\nHost: {ip}\r\n\r\n"

    sock = connect_to_target(ip, port)

    if sock is None:
        #returns nothing if socket inst able to connect
        return ""
    
    else:
        #sending the request to the server
        sock.sendall(
            request.encode()
        )
        #getting the answer
        banner = sock.recv(1024)
        #deocde to get text taht can be read by humans
        banner = banner.decode()
        #split the banner and search the lines to only get server data
        headers = banner.split("\r\n")

        for line in headers:
            if line.lower().startswith("server:"):
                return line.split(":", 1)[1].strip()

        sock.close()



# function for banner grabbing process
def banner_grabbing(ip, port):
    try:
        # Creates a TCP socket that is automatically closed after use.
        #with socket.socket(socket.AF_INET, socket.SOCK_STREAM) as sock:
            # Maximum waiting time for a connection.
        if port in http_ports:
            return http_banner(ip, port)
        else:
            return passive_banner(ip, port)
        
    except Exception as e:
        # returns nothing for now but will be changed
        return ""

