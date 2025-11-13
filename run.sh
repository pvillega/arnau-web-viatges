#!/bin/bash

# ==============================================================================
# 🌍 Els Meus Viatges - Docker Runner Script
# ==============================================================================
# This script builds and runs the travel tracker application in Docker
# Works on: Linux, macOS, and Windows (Git Bash/WSL)
# ==============================================================================

set -e  # Exit on error

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Configuration
IMAGE_NAME="arnau-web-viatges"
CONTAINER_NAME="arnau-web-viatges-app"
PORT=3001
DATA_DIR="./data"

# ==============================================================================
# Helper Functions
# ==============================================================================

print_header() {
    echo -e "${BLUE}╔═══════════════════════════════════════════════════════╗${NC}"
    echo -e "${BLUE}║${NC}  🌍 ${GREEN}Els Meus Viatges - Docker Runner${NC}           ${BLUE}║${NC}"
    echo -e "${BLUE}╚═══════════════════════════════════════════════════════╝${NC}"
    echo
}

print_success() {
    echo -e "${GREEN}✓${NC} $1"
}

print_error() {
    echo -e "${RED}✗${NC} $1"
}

print_warning() {
    echo -e "${YELLOW}⚠${NC} $1"
}

print_info() {
    echo -e "${BLUE}ℹ${NC} $1"
}

# ==============================================================================
# Check Docker Installation
# ==============================================================================

check_docker() {
    print_info "Checking Docker installation..."

    if ! command -v docker &> /dev/null; then
        print_error "Docker is not installed!"
        echo
        print_installation_instructions
        exit 1
    fi

    if ! docker info &> /dev/null; then
        print_error "Docker is not running!"
        echo
        echo "Please start Docker Desktop and try again."
        exit 1
    fi

    print_success "Docker is installed and running"
}

# ==============================================================================
# Installation Instructions
# ==============================================================================

print_installation_instructions() {
    echo -e "${YELLOW}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
    echo -e "${YELLOW}  Docker Installation Instructions${NC}"
    echo -e "${YELLOW}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
    echo

    # Detect OS
    OS="$(uname -s)"
    case "${OS}" in
        Linux*)
            echo -e "${GREEN}📦 Linux Installation:${NC}"
            echo
            echo "For Ubuntu/Debian:"
            echo "  1. Update packages:"
            echo "     sudo apt-get update"
            echo
            echo "  2. Install Docker:"
            echo "     sudo apt-get install docker.io docker-compose"
            echo
            echo "  3. Start Docker:"
            echo "     sudo systemctl start docker"
            echo "     sudo systemctl enable docker"
            echo
            echo "  4. Add your user to docker group (optional, to run without sudo):"
            echo "     sudo usermod -aG docker \$USER"
            echo "     newgrp docker"
            echo
            echo "For other Linux distributions, visit: https://docs.docker.com/engine/install/"
            ;;

        Darwin*)
            echo -e "${GREEN}🍎 macOS Installation:${NC}"
            echo
            echo "Option 1 - Docker Desktop (Recommended):"
            echo "  1. Download Docker Desktop from:"
            echo "     https://www.docker.com/products/docker-desktop/"
            echo
            echo "  2. Install the .dmg file"
            echo
            echo "  3. Open Docker Desktop from Applications"
            echo
            echo "Option 2 - Using Homebrew:"
            echo "  1. Install Homebrew if not installed:"
            echo "     /bin/bash -c \"\$(curl -fsSL https://raw.githubusercontent.com/Homebrew/install/HEAD/install.sh)\""
            echo
            echo "  2. Install Docker:"
            echo "     brew install --cask docker"
            echo
            echo "  3. Open Docker Desktop from Applications"
            ;;

        MINGW*|MSYS*|CYGWIN*)
            echo -e "${GREEN}🪟 Windows Installation:${NC}"
            echo
            echo "1. Download Docker Desktop for Windows from:"
            echo "   https://www.docker.com/products/docker-desktop/"
            echo
            echo "2. Run the installer"
            echo
            echo "3. Restart your computer if prompted"
            echo
            echo "4. Open Docker Desktop from Start Menu"
            echo
            echo "5. Make sure WSL 2 is enabled (Docker Desktop will prompt you)"
            echo
            echo "Note: For Windows, you can run this script in:"
            echo "  - Git Bash (recommended)"
            echo "  - WSL (Windows Subsystem for Linux)"
            echo "  - PowerShell (may need to use './run.sh' or 'bash run.sh')"
            ;;

        *)
            echo "Unknown operating system: ${OS}"
            echo "Please visit https://docs.docker.com/get-docker/ for installation instructions"
            ;;
    esac

    echo
    echo -e "${YELLOW}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
}

# ==============================================================================
# Create Data Directory
# ==============================================================================

create_data_dir() {
    print_info "Setting up data directory..."

    if [ ! -d "$DATA_DIR" ]; then
        mkdir -p "$DATA_DIR"
        print_success "Created data directory: $DATA_DIR"
    else
        print_success "Data directory already exists: $DATA_DIR"
    fi

    # Create a .gitkeep file to ensure the directory is tracked
    touch "$DATA_DIR/.gitkeep"
}

# ==============================================================================
# Stop and Remove Existing Container
# ==============================================================================

cleanup_existing() {
    print_info "Checking for existing containers..."

    if docker ps -a | grep -q "$CONTAINER_NAME"; then
        print_warning "Found existing container, removing it..."
        docker stop "$CONTAINER_NAME" 2>/dev/null || true
        docker rm "$CONTAINER_NAME" 2>/dev/null || true
        print_success "Removed existing container"
    else
        print_success "No existing containers found"
    fi
}

# ==============================================================================
# Build Docker Image
# ==============================================================================

build_image() {
    print_info "Building Docker image (this may take a few minutes)..."
    echo

    if docker build -t "$IMAGE_NAME" .; then
        echo
        print_success "Docker image built successfully!"
    else
        echo
        print_error "Failed to build Docker image"
        exit 1
    fi
}

# ==============================================================================
# Run Container
# ==============================================================================

run_container() {
    print_info "Starting container..."

    # Get absolute path for data directory
    if [[ "$OSTYPE" == "msys" || "$OSTYPE" == "mingw"* ]]; then
        # Windows Git Bash - convert path
        ABS_DATA_DIR="$(cd "$DATA_DIR" && pwd -W 2>/dev/null || pwd)"
    else
        ABS_DATA_DIR="$(cd "$DATA_DIR" && pwd)"
    fi

    docker run -d \
        --name "$CONTAINER_NAME" \
        -p "$PORT:$PORT" \
        -v "$ABS_DATA_DIR:/app/data" \
        -e NODE_ENV=production \
        -e PORT=$PORT \
        --restart unless-stopped \
        "$IMAGE_NAME"

    print_success "Container started successfully!"
}

# ==============================================================================
# Show Status and Access Information
# ==============================================================================

show_info() {
    echo
    echo -e "${GREEN}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
    echo -e "${GREEN}  🎉 Application is running!${NC}"
    echo -e "${GREEN}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
    echo
    echo -e "  ${BLUE}🌐 Web URL:${NC}     http://localhost:$PORT"
    echo -e "  ${BLUE}💾 Database:${NC}    $DATA_DIR/travels.db (persisted)"
    echo -e "  ${BLUE}📦 Container:${NC}   $CONTAINER_NAME"
    echo
    echo -e "${YELLOW}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
    echo -e "${YELLOW}  Useful Commands:${NC}"
    echo -e "${YELLOW}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
    echo
    echo -e "  ${BLUE}View logs:${NC}"
    echo -e "    docker logs $CONTAINER_NAME"
    echo
    echo -e "  ${BLUE}Follow logs:${NC}"
    echo -e "    docker logs -f $CONTAINER_NAME"
    echo
    echo -e "  ${BLUE}Stop application:${NC}"
    echo -e "    docker stop $CONTAINER_NAME"
    echo
    echo -e "  ${BLUE}Start application:${NC}"
    echo -e "    docker start $CONTAINER_NAME"
    echo
    echo -e "  ${BLUE}Remove container:${NC}"
    echo -e "    docker stop $CONTAINER_NAME && docker rm $CONTAINER_NAME"
    echo
    echo -e "  ${BLUE}Rebuild and restart:${NC}"
    echo -e "    ./run.sh"
    echo
    echo -e "${GREEN}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
    echo
}

# ==============================================================================
# Main Execution
# ==============================================================================

main() {
    print_header

    check_docker
    echo

    create_data_dir
    echo

    cleanup_existing
    echo

    build_image
    echo

    run_container
    echo

    # Wait a moment for container to start
    sleep 2

    show_info
}

# Run main function
main
