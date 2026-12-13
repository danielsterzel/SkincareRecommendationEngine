from app.domain.skin import SkinConcern
from mcp.server.mcpserver import MCPServer

mcp = MCPServer("Aurelia", instructions="")


def query_products(
    concerns: list[SkinConcern], excluded_ingredients: list[str], area: str = "face"
):
    """Search safe skincare products matching the user's skin concerns
    Always pass area="face" for facial issues."""
    ...
