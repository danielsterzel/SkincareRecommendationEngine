from functools import lru_cache
from typing import Annotated

from fastapi import Depends
from neo4j import Driver, GraphDatabase

from app.core.settings import settings


@lru_cache
def get_neo4j_driver() -> Driver:
    return GraphDatabase.driver(
        settings.neo4j_uri, auth=(settings.neo4j_db, settings.neo4j_db_password)
    )


Neo4jDriver = Annotated[Driver, Depends(get_neo4j_driver)]
