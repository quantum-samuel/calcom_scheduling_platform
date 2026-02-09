from fastapi import FastAPI, HTTPException, status
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from ldap3 import Server, Connection, ALL, SUBTREE
from dotenv import load_dotenv
import os
import logging

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

load_dotenv()

app = FastAPI(title="LDAP Auth Proxy for Cal.com")

# CORS – allow Vue frontend (adjust if you change port)
app.add_middleware(
    CORSMiddleware,
    allow_origins=os.getenv("CORS_ORIGINS").split(","),
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

class LoginRequest(BaseModel):
    username: str
    password: str

class LoginResponse(BaseModel):
    success: bool
    username: str
    display_name: str
    redirect_url: str

def get_user_display_name(conn, username, base_dn: str) -> str:
    """
    Retrieve the user's display name from LDAP directory.
    Tries common attributes: displayName, cn, givenName + sn
    """
    search_filter = f"(uid={username})"
    attributes = ['displayName', 'cn', 'givenName', 'sn']
    
    try:
        conn.search(
            search_base=f"cn=users,cn=accounts,{base_dn}",
            search_filter=search_filter,
            search_scope=SUBTREE,
            attributes=attributes
        )
        
        if conn.entries:
            entry = conn.entries[0]
            
            # Try displayName first (most appropriate for display)
            if hasattr(entry, 'displayName') and entry.displayName.value:
                return str(entry.displayName.value)
            
            # Try cn (common name)
            elif hasattr(entry, 'cn') and entry.cn.value:
                return str(entry.cn.value)
            
            # Try combining givenName and sn
            elif (hasattr(entry, 'givenName') and entry.givenName.value and 
                  hasattr(entry, 'sn') and entry.sn.value):
                return f"{entry.givenName.value} {entry.sn.value}"
            
            # Fallback to username if no display name found
            return username
        
        return username
        
    except Exception as e:
        logger.warning(f"Failed to retrieve display name for {username}: {e}")
        return username

@app.post("/api/login", response_model=LoginResponse)
async def login(request: LoginRequest):
    """
    Authenticate user against LDAP and return user information.
    """
    ldap_server_url = os.getenv("LDAP_SERVER")
    if not ldap_server_url:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="LDAP server configuration not found"
        )
    
    base_dn = os.getenv('LDAP_BASE_DN')
    if not base_dn:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="LDAP base DN configuration not found"
        )

    # Construct user DN for authentication
    user_dn = f"uid={request.username},cn=users,cn=accounts,{base_dn}"
    
    logger.info(f"Attempting authentication for user: {request.username}")
    
    try:
        # Create LDAP connection
        
        server = Server(ldap_server_url, get_info=ALL)
        conn = Connection(
            server,
            user=user_dn,
            password=request.password,
            auto_bind=False,
            read_only=True,
            raise_exceptions=True
        )

        # StartTLS if not using ldaps:// (common on port 389)
        if not ldap_server_url.startswith("ldaps://"):
            try:
                conn.start_tls()
                logger.info("TLS encryption established")
            except Exception as tls_err:
                logger.warning(f"StartTLS failed (may be optional): {tls_err}")

        # Perform authentication
        conn.bind()
        logger.info(f"Authentication successful for user: {request.username}")

        # Get user display name
        display_name = get_user_display_name(conn, request.username, base_dn)
        
        # Close connection
        conn.unbind()

        # Get redirect URL from environment
        redirect_url = os.getenv("CAL_PRIVATE_BOOKING_URL", "/booking")
        
        response = LoginResponse(
            success=True,
            username=request.username,
            display_name=display_name,
            redirect_url=redirect_url
        )
        
        logger.info(f"Login successful for {request.username} -> {display_name}")
        return response

    except Exception as e:
        logger.error(f"Authentication failed for {request.username}: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail=f"Authentication failed: {str(e)}"
        )

@app.get("/api/health")
async def health_check():
    """Health check endpoint for monitoring"""
    return {"status": "healthy", "service": "ldap-auth-proxy"}

if __name__ == "__main__":
    import uvicorn
    port = int(os.getenv("PORT", 8000))
    uvicorn.run(app, host="0.0.0.0", port=port)
