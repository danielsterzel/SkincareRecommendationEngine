# Cosmetic ingredients and their effects with scientific evidence JSON

This JSON file hopes to create a credible source of information regarding the effects of various cosmetic ingredients. Along with given effects, JSON provides source url's to research studies that prove adverse or positive effects of an ingredient. 

## Field Names and Types
Field names are depicted in this pattern:

> field: field_type

## Caveats
Unfortunately scientific consensus can never be reached. This happens because one study says that there are no significant results that support given property of an ingredient. Sometimes studies have no placebo groups, sometimes studies have small groups, sometimes studies use products that have many different active ingredients / other ingredients and to top it all off each one of them was published by a renowned medical journal or institution. This makes it so that there is no objective or ground truth. Credible sources cannot be truly verified objectively through scientific methods. You will always find a study that contradicts the other one. Sometimes they differ in the approach or methodology enough that they can be labeled as a credible enough source and the other as less credible or without as much supporting evidence as the other one. However many times there are no significant differences between two given studies. This makes it so nothing is certain in this life. This entails that nothing can be truly verified...    

## Json fields and their meanings


>https://www.jaad.org/article/S0190-9622(25)00612-7/fulltext



`aliases: list[string]`: depict other potential names of an ingredient. The ingredient name is not guaranteed, as of now, to be an INCI name of itself. 

`research_status: StringLiteral['partially_reviewed','reviewed']`: informs whether an ingredient needs further clarification of its effects or if there are any doubts. Important to note is: this is a very loose term.




`works: boolean | null`: means that the ingredient has at least one working `helps_with` effect. If an effect isn't verified it's not added to the `helps_with` clauses (excluding partially verified ones).

`desc: string?` : A short description that depicts additional information about the ingredient, or its placement in json(e.g. description why the field `works` is null).
- `category: string`: all ingredients possess a category field. This helps them group into their respective groups (such as in the case of mandelic acid and glycolic acid which were grouped into the 'AHA' family).


`helps_with` field is a list containing logically divided objects each having:
- `concern: string`: a concern that a product is meant to help with.
- `potential_benefits: list[string]`: a mapped listing of what beneficial effects are derived in the evidence tied to a skin concern.
- `evidence: string`: is a short summary lifted *verbatim* from the published study or in some cases a source of the information from the paper(e.g. "Table 1 from source")
- `source: string`: might include more sources separated via `;`.
- `status: StringLiteral['verified', 'partially_verified']`: means that the source study or studies that derived a concern or potential harmful effect, were conducted with significant enough sample size and that possess no apparent lapses in judgement and scientific methods. If there are any doubts ingredient is marked with "partially verified". 
This mark is also used to determine if an ingredient's effect has been verified in extensive research.
- `key_use_case: boolean`: depicts whether an ingredient's target use case is popular(meaning it's recommended frequently by dermatologists). This was derived from this scientific paper:


`may_cause` JSON field depicts what are the possible side effects of an ingredient. It is a list of these types of objects:
- `effect: string`: what **adverse** effect can an ingredient have.
- `source: string`: research paper or other credible source that supports this evidence.
- `evidence: string`: a quick summary either lifted *verbatim* or a string pertaining to graph, table, image etc. from the source.
- `status: StringLiteral['verified', 'partially_verified']`: Whether the evidence is strong enough to be labeled as verified or only partially verified. 

`interacts_with` field is used to depict product interactions whether they be positive or negative. In this field you can find these subfields:
- `ingredient: string`: name of the ingredient that interacts with the one from the higher scope. This field dictates that **only** this ingredient interacts in a specific way according to available scientific literature.
  
- `category: string` inside the `interacts_with` field: This field dictates if an ingredient has positive / negative reactions to a specific group of products. Meaning if there is a category for example "acid" then that means that the ingredient has some positive or negative effect with acids in general. 
This also implies that if we have a specific ingredient name, and no category, the effect is tied to the ingredient mentioned and to it **only**. 
- `interaction_type: StringLiteral['positive', 'negative']`: defines the interaction type.
- `interaction_effect: list[string]`: list of all the effects found in the sources.
- `evidence: string`: a short description supporting the claim. 
- `evidence_source: string`: scientific papers that support the interaction. There might be multiple sources that are separated using semicolon `;`.

Ingredient interactions are bidirectional: meaning if tetrapeptide interacts with vitamin C then vitamin C interacts with tetrapeptide.