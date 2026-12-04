from pydantic import ConfigDict, BaseModel, model_validator, Field

from typing import Literal

from pydantic_core import PydanticCustomError

from app.domain.skin import SkinConcern, SkinBenefit

graph_model_configuration = ConfigDict(frozen=True, extra="forbid")

InteractionType = Literal["positive", "negative"]
CosmeticCategories = Literal["retinoid", "peptide", "vitamin_c"]
Status = Literal["verified", "partially_verified"]
SideEffect = Literal[
    "irritation", "peeling", "burning", "mild_burning", "photosensitivity"
]


class ConfiguredGraphModel(BaseModel):
    model_config = graph_model_configuration


class Beneficial(ConfiguredGraphModel):
    concern: SkinConcern
    potential_benefits: list[SkinBenefit]
    evidence: str
    note: str | None = None
    source: str
    status: Status
    key_use_case: bool | None = None


class Adverse(ConfiguredGraphModel):
    effect: SkinConcern | SideEffect
    source: str
    evidence: str
    status: Status


class Interaction(ConfiguredGraphModel):
    ingredient: str | None = None
    category: str | None = None
    interaction_type: InteractionType
    interaction_effect: list[str]
    evidence: str
    evidence_source: str

    @model_validator(mode="after")
    def ingredient_or_category_exists(self):
        if self.category is None and self.ingredient is None:
            raise PydanticCustomError(
                "null_ingredient_and_category",
                "Interaction needs to have an ingredient or a category. It cannot have two nulls",
            )
        if self.category and self.ingredient:
            raise PydanticCustomError(
                "ambiguous_interaction_error",
                "Interaction cannot have both a certain ingredient and a category at the same time. If both are present this creates an ambiguous interaction.",
            )
        return self


class Ingredient(ConfiguredGraphModel):
    contraindicated_in: list[dict] = []
    aliases: list[str] = Field(default=[])
    category: str | None = None
    desc: str | None = None
    works: bool | None = False
    research_status: Literal["reviewed", "partially_reviewed"]
    helps_with: list[Beneficial] = Field(default=[])
    may_cause: list[Adverse] = Field(default=[])
    interacts_with: list[Interaction] = Field(default=[])
